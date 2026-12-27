"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import useSWR from "swr";
import { EmptyState, Notice } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { ChevronRightIcon, HeartIcon, HelpIcon, MailIcon, PackageIcon, RulerIcon } from "@/components/ui/icons";
import { api, fieldsOf, isWrongPassword, messageOf } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/catalog";
import { saveAccount, signOut, useAccount, useHydrated, type Account, type Order } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { OrderDetails, OrderProgress } from "./OrderDetails";
import { PayPanel } from "./PayPanel";
import { SignIn } from "./SignIn";
import styles from "./commerce.module.css";

export function AccountView() {
  const ready = useHydrated();
  const { account, loading, error } = useAccount();
  if (!ready || loading) return <div className="container page" aria-busy="true"><h1 className="page-title">Account</h1><div className={`skeleton ${styles.loading}`} /></div>;
  if (error && !account) return <div className="container page"><h1 className="page-title">Account</h1><p role="alert">{messageOf(error)}</p><button type="button" className="button" onClick={() => window.location.reload()}>Try again</button></div>;
  return account ? <Dashboard account={account} /> : <SignIn />;
}

const shortcuts = [
  { href: "/favourites", label: "Favourites", icon: <HeartIcon /> },
  { href: "/track-order", label: "Track an order", icon: <PackageIcon /> },
  { href: "/size-guide", label: "Size guide", icon: <RulerIcon /> },
  { href: "/help", label: "Help", icon: <HelpIcon /> },
];

function Dashboard({ account }: { account: Account }) {
  const [problem, setProblem] = useState("");
  return (
    <div className="container page">
      <div className={styles.accountHead}><h1 className="display page-title">Hi, {account.firstName}</h1><button type="button" className="button outline small" onClick={() => signOut().catch((error) => setProblem(messageOf(error)))}>Sign out</button></div>
      <p role="alert" className={styles.problem}>{problem}</p>
      {!account.emailVerified && <ConfirmEmail email={account.email} />}
      <ul className={styles.shortcuts}>{shortcuts.map((s) => <li key={s.href}><Link href={s.href}>{s.icon}{s.label}<ChevronRightIcon size={18} /></Link></li>)}</ul>
      <div className={styles.accountGrid}>
        <Orders />
        <div className={styles.tabPanel}>
          <Details account={account} />
          <Password />
        </div>
      </div>
    </div>
  );
}

function ConfirmEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className={styles.checkBox}>
      <Notice icon={<MailIcon size={20} />}>
        We’ve sent a link to {email}. Follow it to confirm the address is yours and to see any orders you placed as a guest.{" "}
        <button type="button" className="text-link" onClick={() => api.post("/account/verify/resend").then(() => setMessage("Sent. It can take a minute to arrive."), (error) => setMessage(messageOf(error)))}>Send it again</button>{" "}
        <span role="status">{message}</span>
      </Notice>
    </div>
  );
}

function Orders() {
  const [number, setNumber] = useState(1);
  const { data, error } = useSWR(`/account/orders?limit=10&page=${number}`, (path) => api.get<Order[]>(path), { keepPreviousData: true });
  const page = data?.page;
  return (
    <section aria-labelledby="orders-title">
      <h2 id="orders-title">Orders</h2>
      {error ? <p role="alert">{messageOf(error)}</p> : !data ? <div className={`skeleton ${styles.loading}`} /> : data.data.length ? data.data.map((order) => (
        <details key={order.id} className={styles.orderCard}>
          <summary><span><strong>{order.id}</strong>{formatDate(order.placedAt)}</span><span><strong>{formatMoney(order.total)}</strong>{order.paymentStatus === "pending" && order.status !== "Cancelled" ? "Waiting for payment" : order.status}</span></summary>
          <OrderBody order={order} />
        </details>
      )) : <EmptyState icon={<PackageIcon size={36} />} title="No orders yet" action={<Link className="button" href="/shop">Start shopping</Link>}>Your orders and their progress will show here.</EmptyState>}
      {page && page.pages > 1 && (
        <div className={styles.buttonRow}>
          <button type="button" className="button outline small" disabled={number === 1} onClick={() => setNumber(number - 1)}>Newer orders</button>
          <button type="button" className="button outline small" disabled={number >= page.pages} onClick={() => setNumber(number + 1)}>Older orders</button>
        </div>
      )}
    </section>
  );
}

const OrderBody = ({ order }: { order: Order }) => <><OrderProgress order={order} /><PayPanel order={order} /><OrderDetails order={order} /></>;

/** Shared by the two forms: checks the fields, saves, and shows what happened. */
function useSaveForm(required: Record<string, string>, save: (values: Record<string, string>) => Promise<unknown>, done: string) {
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const { values, errors: found, ok } = readForm(form, required);
    setErrors(found);
    setMessage(null);
    if (!ok) return focusFirstError(form, found);
    setBusy(true);
    try {
      await save(values);
      setMessage({ text: done });
      if ("password" in values) form.reset();
    } catch (error) {
      if (isWrongPassword(error)) setErrors({ current: "That isn’t your current password." });
      else { setErrors(fieldsOf(error)); setMessage({ text: messageOf(error), error: true }); }
    }
    setBusy(false);
  };
  return { errors, busy, onSubmit, status: <p role="status" className={message?.error ? styles.problem : styles.saved}>{message?.text}</p> };
}

function Details({ account }: { account: Account }) {
  const { errors, busy, onSubmit, status } = useSaveForm({ firstName: "Enter your first name.", lastName: "Enter your last name." }, ({ firstName, lastName, phone }) => saveAccount({ firstName, lastName, phone }), "Details saved.");
  return (
    <section aria-labelledby="details-title">
      <h2 id="details-title" style={{ marginTop: 0 }}>Your details</h2>
      <form className="stack" noValidate onSubmit={onSubmit}>
        <Field label="First name" name="firstName" autoComplete="given-name" maxLength={80} defaultValue={account.firstName} error={errors.firstName} />
        <Field label="Last name" name="lastName" autoComplete="family-name" maxLength={80} defaultValue={account.lastName} error={errors.lastName} />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={account.phone} required={false} error={errors.phone} />
        <p className="muted">Signed in as {account.email}</p>
        <button className="button" disabled={busy}>Save details</button>
        {status}
      </form>
    </section>
  );
}

function Password() {
  const { errors, busy, onSubmit, status } = useSaveForm({ current: "Enter your current password.", password: "Enter a new password." }, ({ current, password }) => api.put("/account/password", { current, password }), "Password changed. Other devices have been signed out.");
  return (
    <section aria-labelledby="password-title">
      <h2 id="password-title">Password</h2>
      <form className="stack" noValidate onSubmit={onSubmit}>
        <Field label="Current password" name="current" type="password" autoComplete="current-password" maxLength={128} error={errors.current} />
        <Field label="New password" name="password" type="password" autoComplete="new-password" maxLength={128} error={errors.password} hint="At least 8 characters." />
        <button className="button outline" disabled={busy}>Change password</button>
        {status}
      </form>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, Notice } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { ChevronRightIcon, HeartIcon, HelpIcon, InfoIcon, PackageIcon, RulerIcon } from "@/components/ui/icons";
import { formatMoney } from "@/lib/catalog";
import { formatDate, saveProfile, signOut, useHydrated, useOrders, useProfile, type Profile } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { OrderDetails, OrderProgress } from "./OrderDetails";
import styles from "./commerce.module.css";

export function AccountView() {
  const ready = useHydrated();
  const profile = useProfile();
  if (!ready) return <div className="container page"><h1 className="page-title">Account</h1><div className={`skeleton ${styles.loading}`} /></div>;
  return profile ? <Dashboard profile={profile} /> : <SignIn />;
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "join">("in");
  const [errors, setErrors] = useState<Errors>({});
  const joining = mode === "join";
  return (
    <div className={`container page ${styles.signIn}`}>
      <h1 className="display page-title">{joining ? "Join the house" : "Welcome back"}</h1>
      <div className={styles.tabs}>
        <button type="button" aria-pressed={!joining} onClick={() => { setMode("in"); setErrors({}); }}>Sign in</button>
        <button type="button" aria-pressed={joining} onClick={() => { setMode("join"); setErrors({}); }}>Create account</button>
      </div>
      <form className="stack" noValidate onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found } = readForm(form, {
          ...(joining && { firstName: "Enter your first name.", lastName: "Enter your last name." }),
          email: "Enter your email address.",
          password: "Enter a password.",
        });
        if (joining && values.password && values.password.length < 8) found.password = "Use at least 8 characters.";
        setErrors(found);
        if (Object.keys(found).length) return focusFirstError(form, found);
        // The password is checked for length only, then dropped. It is never stored.
        saveProfile({ firstName: values.firstName || values.email.split("@")[0], lastName: values.lastName ?? "", email: values.email });
      }}>
        <Notice icon={<InfoIcon size={20} />}>Preview only: accounts aren’t connected yet, so any details will work. Don’t use a real password.</Notice>
        {joining && (
          <div className="pair">
            <Field label="First name" name="firstName" autoComplete="given-name" error={errors.firstName} />
            <Field label="Last name" name="lastName" autoComplete="family-name" error={errors.lastName} />
          </div>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field key={mode} label="Password" name="password" type="password" autoComplete="off" error={errors.password} hint={joining ? "At least 8 characters." : undefined} />
        <button className="button large block">{joining ? "Create account" : "Sign in"}</button>
      </form>
    </div>
  );
}

const shortcuts = [
  { href: "/favourites", label: "Favourites", icon: <HeartIcon /> },
  { href: "/track-order", label: "Track an order", icon: <PackageIcon /> },
  { href: "/size-guide", label: "Size guide", icon: <RulerIcon /> },
  { href: "/help", label: "Help", icon: <HelpIcon /> },
];

function Dashboard({ profile }: { profile: Profile }) {
  const orders = useOrders();
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);
  return (
    <div className="container page">
      <div className={styles.accountHead}><h1 className="display page-title">Hi, {profile.firstName}</h1><button type="button" className="button outline small" onClick={signOut}>Sign out</button></div>
      <ul className={styles.shortcuts}>{shortcuts.map((s) => <li key={s.href}><Link href={s.href}>{s.icon}{s.label}<ChevronRightIcon size={18} /></Link></li>)}</ul>
      <div className={styles.accountGrid}>
        <section aria-labelledby="orders-title">
          <h2 id="orders-title">Orders</h2>
          {orders.length ? orders.map((order) => (
            <details key={order.id} className={styles.orderCard}>
              <summary><span><strong>{order.id}</strong>{formatDate(order.placedAt)}</span><span><strong>{formatMoney(order.total)}</strong>{order.status}</span></summary>
              <OrderProgress order={order} /><OrderDetails order={order} />
            </details>
          )) : <EmptyState icon={<PackageIcon size={36} />} title="No orders yet" action={<Link className="button" href="/shop">Start shopping</Link>}>Your orders and their progress will show here.</EmptyState>}
        </section>
        <section aria-labelledby="details-title">
          <h2 id="details-title">Your details</h2>
          <form className="stack" noValidate onChange={() => setSaved(false)} onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const { values, errors: found, ok } = readForm(form, { firstName: "Enter your first name.", email: "Enter your email address." });
            setErrors(found);
            if (!ok) return focusFirstError(form, found);
            saveProfile({ firstName: values.firstName, lastName: values.lastName, email: values.email });
            setSaved(true);
          }}>
            <Field label="First name" name="firstName" autoComplete="given-name" defaultValue={profile.firstName} error={errors.firstName} />
            <Field label="Last name" name="lastName" autoComplete="family-name" defaultValue={profile.lastName} required={false} />
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={profile.email} error={errors.email} />
            <button className="button">Save details</button>
            <p role="status" className={styles.saved}>{saved && "Details saved on this device."}</p>
          </form>
        </section>
      </div>
    </div>
  );
}

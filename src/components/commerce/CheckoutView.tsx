"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useShop } from "@/components/layout/ShopProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, SelectField } from "@/components/ui/Field";
import { BagIcon, BankIcon, CardIcon, TruckIcon } from "@/components/ui/icons";
import { api, fieldsOf, messageOf, worthRetrying } from "@/lib/api";
import { formatMoney, imagePath, priceNow } from "@/lib/catalog";
import { emptyBag, rememberOrder, useAccount, useBag, useHydrated, useProducts, useQuote, type PlacedOrder } from "@/lib/store";
import { deliveryMethods, deliveryQuote, HOME_STATE, type DeliveryMethod } from "@/lib/store-config";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { SummaryCard, Totals } from "./OrderSummary";
import styles from "./commerce.module.css";

const required = {
  email: "Enter your email so we can send order updates.",
  firstName: "Enter your first name.",
  lastName: "Enter your last name.",
  phone: "Enter a phone number for the courier.",
  line1: "Enter your street address.",
  city: "Enter your city or town.",
  state: "Choose your state.",
};

/** Tries a few times when no answer comes back, which is safe because of the order's key. */
async function sendOrder(order: object) {
  for (let tries = 1; ; tries++) {
    try { return await api.post<PlacedOrder>("/orders", order); } catch (failure) {
      if (tries === 3 || !worthRetrying(failure)) throw failure;
      await new Promise((resolve) => setTimeout(resolve, tries * 1000));
    }
  }
}

export function CheckoutView() {
  const router = useRouter();
  const { settings } = useShop();
  const ready = useHydrated();
  const { account, loading } = useAccount();
  const lines = useBag();
  const { products } = useProducts(lines.map((line) => line.key));
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState(HOME_STATE);
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [placing, setPlacing] = useState(false);
  const [problem, setProblem] = useState("");
  /** An order we sent without hearing back. It may have been placed, so only this same one can be sent again. */
  const [unanswered, setUnanswered] = useState<object | null>(null);
  const quoteEmail = email || account?.email;
  const { quote, error, checking, refresh } = useQuote({ lines, state, delivery: method, ...(code && { code, ...(quoteEmail && { email: quoteEmail }) }) });

  // Next.js keeps this page's state after navigating away, so reset it on the
  // way out. Otherwise a second checkout would stay on the loading view.
  useEffect(() => () => { setPlacing(false); setErrors({}); setProblem(""); setCode(""); setUnanswered(null); }, []);

  // Waiting for the account means its details are already in the form when it appears.
  if (!ready || loading || (placing && !lines.length)) return <div className="container page" aria-busy="true"><h1 className="page-title">Checkout</h1><div className={`skeleton ${styles.loading}`} /></div>;
  if (!lines.length) return (
    <div className="container page">
      <h1 className="visually-hidden">Checkout</h1>
      <EmptyState icon={<BagIcon size={40} />} title="There’s nothing to check out" action={<Link className="button" href="/shop">Shop all clothing</Link>}>Add a piece to your bag first.</EmptyState>
    </div>
  );
  if (!quote) return (
    <div className="container page" aria-busy={!error}>
      <h1 className="page-title">Checkout</h1>
      {error ? <><p role="alert">{messageOf(error)}</p><button type="button" className="button" onClick={() => refresh()}>Try again</button></> : <div className={`skeleton ${styles.loading}`} />}
    </div>
  );

  const blocked = quote.lines.filter((line) => line.problem);
  const applied = quote.code && !quote.code.problem ? quote.code.name : null;
  const online = settings.payments.includes("card");

  const place = async (form: HTMLFormElement) => {
    let order = unanswered;
    if (!order) {
      const { values, errors: found, ok } = readForm(form, required);
      setErrors(found);
      if (!ok) return focusFirstError(form, found);
      order = {
        lines, state, delivery: method, ...(code && { code }),
        customer: { firstName: values.firstName, lastName: values.lastName, email: values.email, phone: values.phone },
        address: { line1: values.line1, line2: values.line2, city: values.city },
        payment: values.payment === "card" ? "card" : "transfer",
        expectedTotal: quote.total,
        // The backend makes one order for each key, however many times it arrives.
        idempotencyKey: crypto.randomUUID(),
      };
    }
    setProblem("");
    setPlacing(true);
    try {
      const { data } = await sendOrder(order);
      rememberOrder(data.order);
      emptyBag();
      if (data.payment?.kind === "online") window.location.assign(data.payment.url);
      else router.replace("/checkout/confirmation");
    } catch (failure) {
      setPlacing(false);
      if (worthRetrying(failure)) {
        setUnanswered(order);
        return setProblem("We lost touch with the store, so we don’t know if your order went through. Try again in a moment. It can’t be placed twice.");
      }
      // The backend said no, so nothing was ordered and the next try is a new one.
      setUnanswered(null);
      const named = Object.entries(fieldsOf(failure)).map(([path, message]) => [path.split(".").at(-1)!, message]);
      const next = Object.fromEntries(named.filter(([name]) => name in required));
      setErrors(next);
      setProblem(messageOf(failure));
      if (Object.keys(next).length) focusFirstError(form, next);
      // Prices, stock or the code may have changed, so show the current ones.
      void refresh();
    }
  };
  const locked = placing || unanswered !== null;

  return (
    <div className={`container page ${styles.columns}`}>
      <form noValidate onSubmit={(event) => { event.preventDefault(); void place(event.currentTarget); }}>
        <h1 className={styles.title}>Checkout</h1>
        {!account && <p className={styles.checkBox}><Link className="text-link" href="/account">Sign in</Link> to fill in your details, or carry on as a guest.</p>}

        <fieldset className={styles.step} disabled={locked}>
          <legend>Contact</legend>
          <div className="stack">
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={account?.email} error={errors.email} onBlur={(e) => { const typed = e.target.value.trim(); if (e.target.validity.valid) setEmail(typed); }} />
            <div className="pair">
              <Field label="First name" name="firstName" autoComplete="given-name" maxLength={80} defaultValue={account?.firstName} error={errors.firstName} />
              <Field label="Last name" name="lastName" autoComplete="family-name" maxLength={80} defaultValue={account?.lastName} error={errors.lastName} />
            </div>
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={account?.phone} hint="The courier will call this number." error={errors.phone} />
          </div>
        </fieldset>

        <fieldset className={styles.step} disabled={locked}>
          <legend>Delivery address</legend>
          <div className="stack">
            <Field label="Street address" name="line1" autoComplete="address-line1" maxLength={200} error={errors.line1} />
            <Field label="Flat, estate or landmark" name="line2" autoComplete="address-line2" maxLength={200} required={false} />
            <div className="pair">
              <Field label="City or town" name="city" autoComplete="address-level2" maxLength={100} error={errors.city} />
              <SelectField label="State" name="state" autoComplete="address-level1" value={state} onChange={(e) => setState(e.target.value)} error={errors.state}>
                {settings.states.map((s) => <option key={s}>{s}</option>)}
              </SelectField>
            </div>
          </div>
        </fieldset>

        <fieldset className={styles.step} disabled={locked}>
          <legend>Delivery method</legend>
          <div className={styles.options}>
            {deliveryMethods.map((m) => {
              const option = deliveryQuote(settings.delivery, m, state);
              return (
                <label key={m}>
                  <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />
                  <TruckIcon /><span><strong>{option.label}</strong>{option.time}</span><em>{option.fee ? formatMoney(option.fee) : "Free"}</em>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className={styles.step} disabled={locked}>
          <legend>Payment</legend>
          <div className={styles.options}>
            {online && <label><input type="radio" name="payment" value="card" defaultChecked /><CardIcon /><span><strong>Card</strong>Pay on Flutterwave’s secure page</span></label>}
            <label><input type="radio" name="payment" value="transfer" defaultChecked={!online} /><BankIcon /><span><strong>Bank transfer</strong>{online ? "Get account details on Flutterwave’s secure page" : "Get account details after you order"}</span></label>
          </div>
        </fieldset>

        {blocked.length > 0 && !locked && <p role="alert" className={styles.problem}>{blocked.map((line) => line.problem).join(" ")} <Link className="text-link" href="/bag">Edit your bag</Link></p>}
        <p role="alert" className={styles.problem}>{problem}</p>
        <button className="button large block" disabled={placing || (!unanswered && (checking || !quote.ready))}>{placing ? "Placing your order…" : unanswered ? "Try again" : `${online && quote.total > 0 ? "Continue to payment" : "Place order"}, ${formatMoney(quote.total)}`}</button>
        <p className={styles.terms}>By ordering you agree to the <Link className="text-link" href="/terms">terms of sale</Link>.</p>
      </form>

      <SummaryCard title="Your order">
        {/* Nothing here may change while the same order is waiting to be sent again. */}
        <div inert={unanswered !== null} style={{ display: "contents" }}>
        <Totals subtotal={quote.subtotal} discount={applied ? { code: applied, amount: quote.discount } : null} delivery={quote.delivery.fee} total={quote.total} />
        {applied
          ? <p className={styles.codeApplied} role="status"><span>Code <strong>{applied}</strong> applied</span><button type="button" className="text-link" onClick={() => setCode("")}>Remove</button></p>
          : (
            <form className={styles.code} noValidate onSubmit={(event) => {
              event.preventDefault();
              const typed = String(new FormData(event.currentTarget).get("code")).trim();
              if (typed === code) void refresh(); else setCode(typed);
            }}>
              <div className={styles.codeRow}><Field label="Discount code" name="code" required={false} maxLength={40} autoComplete="off" style={{ textTransform: "uppercase" }} defaultValue={code} /><button className="button outline" disabled={checking}>Apply</button></div>
              <p role="status" className={styles.problem}>{code ? quote.code?.problem : ""}</p>
              {code && quote.code?.problem && <button type="button" className="text-link" onClick={() => setCode("")}>Carry on without a code</button>}
            </form>
          )}
        <ul className={styles.mini}>
          {lines.map(({ key, size, quantity }) => {
            const product = products?.find((p) => p.key === key);
            return product && (
              <li key={key + size}>
                <Image src={imagePath(product.gallery[0])} alt="" width={96} height={96} />
                <p><strong>{product.name}</strong><br />{product.color}, size {size}<br />Qty {quantity} · {formatMoney(priceNow(product) * quantity)}</p>
              </li>
            );
          })}
        </ul>
        <Link className="text-link" href="/bag">Edit bag</Link>
        </div>
      </SummaryCard>
    </div>
  );
}

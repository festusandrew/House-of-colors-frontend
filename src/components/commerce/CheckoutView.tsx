"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState, Notice } from "@/components/ui/EmptyState";
import { Field, SelectField } from "@/components/ui/Field";
import { BagIcon, BankIcon, CardIcon, InfoIcon, TruckIcon } from "@/components/ui/icons";
import { formatMoney, imagePath } from "@/lib/catalog";
import { placeOrder, useBag, useHydrated, useProfile } from "@/lib/store";
import { deliveryQuote, nigerianStates, storeConfig, type DeliveryMethod } from "@/lib/store-config";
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
const methods = Object.keys(storeConfig.delivery) as DeliveryMethod[];

export function CheckoutView() {
  const router = useRouter();
  const ready = useHydrated();
  const profile = useProfile();
  const { items, subtotal } = useBag();
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState("Lagos");
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [placing, setPlacing] = useState(false);
  const delivery = deliveryQuote(method, state);

  // Next.js keeps this page's state after navigating away, so reset it on the
  // way out. Otherwise a second checkout would stay on the loading view.
  useEffect(() => () => { setPlacing(false); setErrors({}); }, []);

  if (!ready || placing) return <div className="container page" aria-busy="true"><h1 className="page-title">Checkout</h1><div className={`skeleton ${styles.loading}`} /></div>;
  if (!items.length) return (
    <div className="container page">
      <h1 className="visually-hidden">Checkout</h1>
      <EmptyState icon={<BagIcon size={40} />} title="There’s nothing to check out" action={<Link className="button" href="/shop">Shop all clothing</Link>}>Add a piece to your bag first.</EmptyState>
    </div>
  );

  return (
    <div className={`container page ${styles.columns}`}>
      <form noValidate onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found, ok } = readForm(form, required);
        setErrors(found);
        if (!ok) return focusFirstError(form, found);
        setPlacing(true);
        placeOrder({
          customer: { firstName: values.firstName, lastName: values.lastName, email: values.email, phone: values.phone },
          address: { line1: values.line1, line2: values.line2, city: values.city, state: values.state },
          delivery: { method, ...delivery },
          payment: values.payment === "transfer" ? "transfer" : "card",
        });
        router.replace("/checkout/confirmation");
      }}>
        <h1 className={styles.title}>Checkout</h1>
        <Notice icon={<InfoIcon size={20} />}>This is a preview of the store. You can place a test order, but no payment is taken and nothing will be delivered.</Notice>

        <fieldset className={styles.step}>
          <legend>Contact</legend>
          <div className="stack">
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={profile?.email} error={errors.email} />
            <div className="pair">
              <Field label="First name" name="firstName" autoComplete="given-name" defaultValue={profile?.firstName} error={errors.firstName} />
              <Field label="Last name" name="lastName" autoComplete="family-name" defaultValue={profile?.lastName} error={errors.lastName} />
            </div>
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" hint="The courier will call this number." error={errors.phone} />
          </div>
        </fieldset>

        <fieldset className={styles.step}>
          <legend>Delivery address</legend>
          <div className="stack">
            <Field label="Street address" name="line1" autoComplete="address-line1" error={errors.line1} />
            <Field label="Flat, estate or landmark" name="line2" autoComplete="address-line2" required={false} />
            <div className="pair">
              <Field label="City or town" name="city" autoComplete="address-level2" error={errors.city} />
              <SelectField label="State" name="state" autoComplete="address-level1" value={state} onChange={(e) => setState(e.target.value)} error={errors.state}>
                {nigerianStates.map((s) => <option key={s}>{s}</option>)}
              </SelectField>
            </div>
          </div>
        </fieldset>

        <fieldset className={styles.step}>
          <legend>Delivery method</legend>
          <div className={styles.options}>
            {methods.map((m) => {
              const quote = deliveryQuote(m, state);
              return (
                <label key={m}>
                  <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />
                  <TruckIcon /><span><strong>{quote.label}</strong>{quote.time}</span><em>{formatMoney(quote.fee)}</em>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className={styles.step}>
          <legend>Payment</legend>
          <div className={styles.options}>
            <label><input type="radio" name="payment" value="card" defaultChecked /><CardIcon /><span><strong>Card</strong>Pay on the payment provider’s secure page</span></label>
            <label><input type="radio" name="payment" value="transfer" /><BankIcon /><span><strong>Bank transfer</strong>Get account details after you order</span></label>
          </div>
        </fieldset>

        <button className="button large block">Place test order, {formatMoney(subtotal + delivery.fee)}</button>
        <p className={styles.terms}>By ordering you agree to the <Link className="text-link" href="/terms">terms of sale</Link>.</p>
      </form>

      <SummaryCard title="Your order">
        <Totals subtotal={subtotal} delivery={delivery.fee} total={subtotal + delivery.fee} />
        <ul className={styles.mini}>
          {items.map(({ key, size, quantity, product }) => (
            <li key={key + size}>
              <Image src={imagePath(product.gallery[0])} alt="" width={96} height={96} />
              <p><strong>{product.name}</strong><br />{product.color}, size {size}<br />Qty {quantity} · {formatMoney(product.price * quantity)}</p>
            </li>
          ))}
        </ul>
        <Link className="text-link" href="/bag">Edit bag</Link>
      </SummaryCard>
    </div>
  );
}

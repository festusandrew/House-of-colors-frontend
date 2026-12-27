"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { useOrders } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { OrderDetails, OrderProgress } from "./OrderDetails";
import styles from "./commerce.module.css";

export function TrackOrderView() {
  const orders = useOrders();
  const [errors, setErrors] = useState<Errors>({});
  const [lookup, setLookup] = useState<{ id: string; email: string } | null>(null);
  const order = lookup && orders.find((o) => o.id === lookup.id && o.customer.email.toLowerCase() === lookup.email);
  return (
    <div className="container page narrow">
      <h1 className="display page-title">Track an order</h1>
      <form className="stack" noValidate onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found, ok } = readForm(form, { orderId: "Enter your order number.", email: "Enter the email you ordered with." });
        setErrors(found);
        setLookup(null);
        if (!ok) return focusFirstError(form, found);
        setLookup({ id: values.orderId.toUpperCase(), email: values.email.toLowerCase() });
      }}>
        <Field label="Order number" name="orderId" placeholder="HOC-…" autoComplete="off" error={errors.orderId} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <button className="button large">Find order</button>
      </form>
      <div role="status" className={styles.lookup}>
        {lookup && !order && <p>We couldn’t find that order. Check the number and email, and use the same device you ordered on: preview orders are only kept there.</p>}
        {order && <><h2>{order.id}</h2><OrderProgress order={order} /><OrderDetails order={order} /></>}
      </div>
    </div>
  );
}

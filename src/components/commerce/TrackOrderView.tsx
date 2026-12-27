"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { messageOf } from "@/lib/api";
import { useOrder } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { OrderDetails, OrderProgress } from "./OrderDetails";
import { PayPanel } from "./PayPanel";
import styles from "./commerce.module.css";

export function TrackOrderView() {
  const [errors, setErrors] = useState<Errors>({});
  const [lookup, setLookup] = useState<{ number: string; email: string } | null>(null);
  const { order, error, refresh } = useOrder(lookup);
  return (
    <div className="container page narrow">
      <h1 className="display page-title">Track an order</h1>
      <form className="stack" noValidate onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found, ok } = readForm(form, { orderId: "Enter your order number.", email: "Enter the email you ordered with." });
        setErrors(found);
        if (!ok) { setLookup(null); return focusFirstError(form, found); }
        const next = { number: values.orderId.toUpperCase(), email: values.email.toLowerCase() };
        if (lookup?.number === next.number && lookup.email === next.email) void refresh();
        else setLookup(next);
      }}>
        <Field label="Order number" name="orderId" placeholder="HOC-…" autoComplete="off" error={errors.orderId} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <button className="button large">Find order</button>
      </form>
      <div role="status" className={styles.lookup}>
        {lookup && !order && <p>{error ? messageOf(error) : "Looking for your order…"}</p>}
        {order && <><h2>{order.id}</h2><OrderProgress order={order} /><PayPanel order={order} /><OrderDetails order={order} /></>}
      </div>
    </div>
  );
}

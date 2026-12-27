"use client";

import { useState } from "react";
import useSWR from "swr";
import { useShop } from "@/components/layout/ShopProvider";
import { Notice } from "@/components/ui/EmptyState";
import { BankIcon } from "@/components/ui/icons";
import { api, messageOf } from "@/lib/api";
import { formatMoney } from "@/lib/catalog";
import { isUnpaid, type Order, type PlacedOrder } from "@/lib/store";
import styles from "./commerce.module.css";

const payFor = (order: Order) => api.post<PlacedOrder>("/orders/pay", { number: order.id, email: order.customer.email });

/** How to pay for an order that hasn't been paid for yet. Shows nothing for any other order. */
export function PayPanel({ order }: { order: Order }) {
  const online = useShop().settings.payments.includes("card");
  if (!isUnpaid(order)) return null;
  return online ? <PayOnline order={order} /> : <TransferDetails order={order} />;
}

function PayOnline({ order }: { order: Order }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  return (
    <section className={styles.pay} aria-label="Payment">
      <h2>This order hasn’t been paid for</h2>
      <p>We’ll start on it once you’ve paid. Unpaid orders are cancelled after a while, so someone else can buy the pieces.</p>
      <button type="button" className="button" disabled={busy} onClick={async () => {
        setBusy(true);
        setProblem("");
        try {
          const { data } = await payFor(order);
          if (data.payment?.kind === "online") return window.location.assign(data.payment.url);
          // Paid or cancelled since this page was opened.
          if (!data.paymentProblem) return window.location.reload();
          setProblem(data.paymentProblem);
        } catch (error) {
          setProblem(messageOf(error));
        }
        setBusy(false);
      }}>Pay {formatMoney(order.total)}</button>
      <p role="alert" className={styles.problem}>{problem}</p>
    </section>
  );
}

function TransferDetails({ order }: { order: Order }) {
  const { data, error } = useSWR(["pay", order.id], () => payFor(order), { revalidateOnFocus: false });
  const step = data?.data.payment;
  return (
    <section className={styles.pay} aria-label="Payment">
      <h2>Pay by bank transfer</h2>
      {error ? <p role="alert" className={styles.problem}>{messageOf(error)}</p> : !data ? <div className="skeleton" style={{ height: 96 }} /> : step?.kind === "bank-transfer" && (
        <>
          <dl className={styles.totals}>
            <div><dt>Amount</dt><dd>{formatMoney(step.amount)}</dd></div>
            <div><dt>Reference</dt><dd>{step.reference}</dd></div>
          </dl>
          {step.details ? <p className={styles.bank}>{step.details}</p> : <Notice icon={<BankIcon size={20} />}>We’ll contact you with the account to pay into.</Notice>}
          <p>Use the reference so we can match your payment. We’ll pack your order once it arrives.</p>
        </>
      )}
    </section>
  );
}

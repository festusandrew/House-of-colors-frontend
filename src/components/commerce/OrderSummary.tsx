import type { ReactNode } from "react";
import { formatMoney } from "@/lib/catalog";
import styles from "./commerce.module.css";

export function Totals({ subtotal, discount, delivery, total }: { subtotal: number; discount?: { code: string; amount: number } | null; delivery: number | null; total: number }) {
  return (
    <dl className={styles.totals}>
      <div><dt>Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
      {discount && discount.amount > 0 && <div><dt>Code {discount.code}</dt><dd>−{formatMoney(discount.amount)}</dd></div>}
      <div><dt>Delivery</dt><dd>{delivery === null ? "Worked out at checkout" : delivery === 0 ? "Free" : formatMoney(delivery)}</dd></div>
      <div className={styles.grand}><dt>Total</dt><dd>{formatMoney(total)}</dd></div>
    </dl>
  );
}

export function SummaryCard({ title, children }: { title: string; children: ReactNode }) {
  return <aside className={styles.summary} aria-label={title}><h2>{title}</h2>{children}</aside>;
}

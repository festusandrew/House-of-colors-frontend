"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ArrowDownIcon, ArrowUpIcon, PackageIcon } from "@/components/ui/icons";
import { address, useAdmin, useStaff, type AdminOrder } from "@/lib/admin/data";
import { compactMoney } from "@/lib/admin/metrics";
import { formatDate, formatMoney } from "@/lib/catalog";
import { sections } from "./AdminShell";
import { ChartCard, ColorBars, SalesTrend } from "./charts";
import { Await, Card, PageHead, Status, Tabs, Thumb } from "./ui";
import styles from "./admin.module.css";

type Period = { sales: number; orders: number; units: number; average: number };
type Overview = {
  current: Period;
  previous: Period;
  daily: { date: string; sales: number; orders: number }[];
  colors: { name: string; hex: string; sales: number; units: number }[];
  bestSellers: { key: string; name: string; image: string; sales: number; units: number }[];
  lowStock: { key: string; name: string; size: string; stock: number }[];
  toPack: number;
  awaitingPayment: number;
};

const ranges = [{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "90 days" }];

export function OverviewView() {
  const staff = useStaff();
  const [range, setRange] = useState("30");
  const reports = staff.can("reports");
  return (
    <>
      <PageHead title={`Hello, ${staff.name.split(" ")[0]}`}>{reports && <Tabs label="Period" options={ranges} value={range} onChange={setRange} />}</PageHead>
      {reports ? <Report days={Number(range)} /> : (
        <Card title="Your sections">
          <ul className={styles.list}>{sections.filter((s) => s.needs && staff.can(s.needs)).map((s) => <li key={s.href}>{s.icon}<div><Link href={s.href}>{s.label}</Link></div></li>)}</ul>
        </Card>
      )}
    </>
  );
}

function Kpi({ label, value, now, before, days }: { label: string; value: string; now: number; before: number; days: number }) {
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  return (
    <div className={styles.kpi}>
      <p>{label}</p>
      <p className={styles.value}>{value}</p>
      <p className={styles.delta}>
        {change === null ? "No earlier sales to compare" : <><b data-up={change > 0 || undefined} data-down={change < 0 || undefined}>{change > 0 ? <ArrowUpIcon size={14} /> : change < 0 ? <ArrowDownIcon size={14} /> : null}{change > 0 ? "+" : ""}{change}%</b>vs previous {days} days</>}
      </p>
    </div>
  );
}

function Report({ days }: { days: number }) {
  const report = useAdmin<Overview>(address("/admin/overview", { days }));
  const latest = useAdmin<AdminOrder[]>("/admin/orders?limit=9");
  return (
    <Await from={report}>{({ current, previous, daily, colors, bestSellers, lowStock, toPack, awaitingPayment }) => {
      const low = [...new Map(lowStock.map((row) => [row.key, { ...row, sizes: lowStock.filter((r) => r.key === row.key) }])).values()];
      return (
        <>
          <div className={styles.kpis}>
            <Kpi label="Sales" value={compactMoney(current.sales)} now={current.sales} before={previous.sales} days={days} />
            <Kpi label="Orders" value={current.orders.toLocaleString("en-NG")} now={current.orders} before={previous.orders} days={days} />
            <Kpi label="Average order" value={compactMoney(current.average)} now={current.average} before={previous.average} days={days} />
            <div className={styles.kpi}>
              <p>Waiting to be packed</p>
              <p className={styles.value}>{toPack}</p>
              <p className={styles.delta}><Link href="/admin/orders?status=Received&payment=paid">See these orders</Link></p>
            </div>
          </div>
          {awaitingPayment > 0 && <p className={styles.muted} style={{ marginBottom: 16 }}>{awaitingPayment} more {awaitingPayment === 1 ? "order is" : "orders are"} waiting for payment. <Link className="text-link" href="/admin/orders?status=Received&payment=pending">See them</Link></p>}
          <div className={styles.stackCards}>
            {current.orders === 0 ? (
              <Card><EmptyState icon={<PackageIcon size={36} />} title={`No sales in the last ${days} days`} action={<Link className="button" href="/admin/orders">All orders</Link>}>Orders count as sales once they are paid for.</EmptyState></Card>
            ) : (
              <div className={`${styles.split} ${styles.stretch}`}>
                <ChartCard title="Daily sales" note="Paid orders, without delivery, cancelled or refunded ones" head={["Day", "Sales", "Orders"]} rows={daily.toReversed().map((d) => [formatDate(d.date), formatMoney(d.sales), d.orders])}><SalesTrend days={daily.map((d) => ({ ...d, date: new Date(`${d.date}T12:00`) }))} /></ChartCard>
                <ChartCard title="Sales by colour" note={`Last ${days} days`} head={["Colour", "Sales", "Pieces"]} rows={colors.map((c) => [c.name, formatMoney(c.sales), c.units])}><ColorBars rows={colors} /></ChartCard>
              </div>
            )}
            <div className={styles.split}>
              <Card title="Latest orders" action={<Link className="text-link" href="/admin/orders">All orders</Link>}>
                <Await from={latest}>{(orders) => orders.length ? (
                  <ul className={styles.list}>
                    {orders.map((o) => (
                      <li key={o.id}><div><Link href={`/admin/orders/${o.id}`}>{o.customer.firstName} {o.customer.lastName}</Link><p>{o.id}, {formatDate(o.placedAt)}</p></div><Status>{o.paymentStatus === "pending" && o.status === "Received" ? "Awaiting payment" : o.status}</Status><strong>{formatMoney(o.total)}</strong></li>
                    ))}
                  </ul>
                ) : <p className={styles.muted}>No orders yet.</p>}</Await>
              </Card>
              <div className={styles.stackCards}>
                {bestSellers.length > 0 && (
                  <Card title="Best sellers" action={<span className={`${styles.muted} ${styles.small}`}>Last {days} days</span>}>
                    <ul className={styles.list}>
                      {bestSellers.map((p) => <li key={p.key}><Thumb image={p.image} /><div><Link href={`/admin/products/${p.key}`}>{p.name}</Link><p>{p.units} sold</p></div><strong>{compactMoney(p.sales)}</strong></li>)}
                    </ul>
                  </Card>
                )}
                <Card title="Running low">
                  {low.length ? (
                    <ul className={styles.list}>
                      {low.map((p) => <li key={p.key}><div><Link href={`/admin/products/${p.key}`}>{p.name}</Link><p>{p.sizes.map((s) => `${s.size}: ${s.stock || "none"}`).join(", ")}</p></div></li>)}
                    </ul>
                  ) : <p className={styles.muted}>No live product is below its stock limit.</p>}
                </Card>
              </div>
            </div>
          </div>
        </>
      );
    }}</Await>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ArrowDownIcon, ArrowUpIcon, PackageIcon } from "@/components/ui/icons";
import { lowSizes, useAdminOrders, useAdminProducts, useSettings, useStaff } from "@/lib/admin/data";
import { compactMoney, counted, dailySales, salesByColor, salesByProduct, salesOf, splitPeriod } from "@/lib/admin/metrics";
import { formatMoney } from "@/lib/catalog";
import { formatDate } from "@/lib/store";
import { ChartCard, ColorBars, SalesTrend } from "./charts";
import { Card, PageHead, Status, Tabs, Thumb } from "./ui";
import styles from "./admin.module.css";

const ranges = [{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "90 days" }];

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

export function OverviewView() {
  const [range, setRange] = useState("30");
  const days = Number(range);
  const staff = useStaff();
  const orders = useAdminOrders();
  const products = useAdminProducts();
  const { current, previous } = splitPeriod(orders, days);
  const sales = salesOf(current);
  const salesBefore = salesOf(previous);
  const count = counted(current).length;
  const countBefore = counted(previous).length;
  const daily = dailySales(current, days);
  const colors = salesByColor(current, products);
  const best = salesByProduct(current, products).slice(0, 5);
  const toPack = orders.filter((o) => o.status === "Received").length;
  const { lowStockLimit } = useSettings();
  const low = products.filter((p) => p.status === "Live" && lowSizes(p, lowStockLimit).length);

  return (
    <>
      <PageHead title={`Hello, ${staff?.name.split(" ")[0] ?? "there"}`}><Tabs label="Period" options={ranges} value={range} onChange={setRange} /></PageHead>
      <div className={styles.kpis}>
        <Kpi label="Sales" value={compactMoney(sales)} now={sales} before={salesBefore} days={days} />
        <Kpi label="Orders" value={count.toLocaleString("en-NG")} now={count} before={countBefore} days={days} />
        <Kpi label="Average order" value={compactMoney(count ? sales / count : 0)} now={count ? sales / count : 0} before={countBefore ? salesBefore / countBefore : 0} days={days} />
        <div className={styles.kpi}>
          <p>Waiting to be packed</p>
          <p className={styles.value}>{toPack}</p>
          <p className={styles.delta}><Link href="/admin/orders?status=Received">See these orders</Link></p>
        </div>
      </div>

      {count === 0 ? (
        <Card><EmptyState icon={<PackageIcon size={36} />} title={`No sales in the last ${days} days`} action={<Link className="button" href="/shop" target="_blank">Open the store</Link>}>Place a test order in the store and it will show up here.</EmptyState></Card>
      ) : (
        <div className={styles.stackCards}>
          <div className={`${styles.split} ${styles.stretch}`}>
            <ChartCard title="Daily sales" note="Products only, without delivery or cancelled orders" head={["Day", "Sales", "Orders"]} rows={daily.toReversed().map((d) => [formatDate(d.date.toISOString()), formatMoney(d.sales), d.orders])}><SalesTrend days={daily} /></ChartCard>
            <ChartCard title="Sales by colour" note={`Last ${days} days`} head={["Colour", "Sales", "Pieces"]} rows={colors.map((c) => [c.name, formatMoney(c.sales), c.units])}><ColorBars rows={colors} /></ChartCard>
          </div>
          <div className={styles.split}>
            <Card title="Latest orders" action={<Link className="text-link" href="/admin/orders">All orders</Link>}>
              <ul className={styles.list}>
                {orders.slice(0, 9).map((o) => (
                  <li key={o.id}><div><Link href={`/admin/orders/${o.id}`}>{o.customer.firstName} {o.customer.lastName}</Link><p>{o.id}, {formatDate(o.placedAt)}</p></div><Status>{o.status}</Status><strong>{formatMoney(o.total)}</strong></li>
                ))}
              </ul>
            </Card>
            <div className={styles.stackCards}>
              <Card title="Best sellers" action={<span className={`${styles.muted} ${styles.small}`}>Last {days} days</span>}>
                <ul className={styles.list}>
                  {best.map(({ product, units, sales: value }) => <li key={product.key}><Thumb image={product.gallery[0]} /><div><Link href={`/admin/products/${product.key}`}>{product.name}</Link><p>{units} sold</p></div><strong>{compactMoney(value)}</strong></li>)}
                </ul>
              </Card>
              <Card title="Running low">
                {low.length ? (
                  <ul className={styles.list}>
                    {low.map((p) => <li key={p.key}><Thumb image={p.gallery[0]} /><div><Link href={`/admin/products/${p.key}`}>{p.name}</Link><p>{lowSizes(p, lowStockLimit).map((s) => `${s}: ${p.stock![s] || "none"}`).join(", ")}</p></div></li>)}
                  </ul>
                ) : <p className={styles.muted}>No live product is below its stock limit.</p>}
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

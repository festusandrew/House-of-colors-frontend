"use client";

import { useState, type ReactNode } from "react";
import { OverviewIcon, TableIcon } from "@/components/ui/icons";
import { useSampleData } from "@/lib/admin/data";
import { axisTicks, compactMoney } from "@/lib/admin/metrics";
import { formatMoney } from "@/lib/catalog";
import styles from "./charts.module.css";

/** Chart with a switch to the same numbers as a table. */
export function ChartCard({ title, note, head, rows, children }: { title: string; note: string; head: string[]; rows: (string | number)[][]; children: ReactNode }) {
  const [table, setTable] = useState(false);
  const sample = useSampleData();
  return (
    <figure className={styles.card}>
      <figcaption>
        <div><h2>{title}</h2><p>{sample && "Sample data. "}{note}</p></div>
        <button type="button" onClick={() => setTable(!table)}>{table ? <><OverviewIcon size={18} />Chart</> : <><TableIcon size={18} />Table</>}</button>
      </figcaption>
      {table ? (
        <div className={styles.table} tabIndex={0} role="region" aria-label={`${title}, table`}>
          <table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => i ? <td key={head[i]}>{cell}</td> : <th key={head[i]} scope="row">{cell}</th>)}</tr>)}</tbody></table>
        </div>
      ) : children}
    </figure>
  );
}

const shortDate = (date: Date) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short" }).format(date);
const longDate = (date: Date) => new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "long" }).format(date);

export function SalesTrend({ days }: { days: { date: Date; sales: number; orders: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const ticks = axisTicks(Math.max(...days.map((d) => d.sales)));
  const top = ticks.at(-1)!;
  const x = (i: number) => (i / Math.max(1, days.length - 1)) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const line = days.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.sales)}`).join("");
  const labels = [...new Set(Array.from({ length: Math.min(6, days.length) }, (_, i, all = Math.min(6, days.length) - 1) => Math.round((i / all) * (days.length - 1))))];
  const point = active === null ? null : days[active];

  return (
    <div
      className={styles.trend}
      tabIndex={0}
      role="group"
      aria-label={`Daily sales for ${days.length} days. Use the left and right arrow keys to read each day.`}
      onKeyDown={(event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (step) { event.preventDefault(); setActive(Math.min(days.length - 1, Math.max(0, (active ?? days.length - 1 - step) + step))); }
        if (event.key === "Escape") setActive(null);
      }}
      onBlur={() => setActive(null)}
    >
      <div className={styles.yAxis} aria-hidden="true">{ticks.map((t) => <span key={t} style={{ top: `${y(t)}%` }}>{compactMoney(t)}</span>)}</div>
      <div
        className={styles.plot}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setActive(Math.min(days.length - 1, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * (days.length - 1)))));
        }}
        onPointerLeave={() => setActive(null)}
      >
        {ticks.map((t) => <i key={t} className={styles.grid} style={{ top: `${y(t)}%` }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`${line}L100,100L0,100Z`} className={styles.area} />
          <path d={line} className={styles.line} vectorEffect="non-scaling-stroke" />
        </svg>
        {!point && <i className={styles.dot} style={{ left: "100%", top: `${y(days.at(-1)!.sales)}%` }} />}
        {point && active !== null && (
          <>
            <i className={styles.crosshair} style={{ left: `${x(active)}%` }} />
            <i className={styles.dot} style={{ left: `${x(active)}%`, top: `${y(point.sales)}%` }} />
            <div className={styles.tip} data-flip={x(active) > 60 || undefined} style={{ left: `${x(active)}%` }}>
              <strong>{formatMoney(point.sales)}</strong><span>{point.orders} {point.orders === 1 ? "order" : "orders"}</span><span>{longDate(point.date)}</span>
            </div>
          </>
        )}
      </div>
      <div className={styles.xAxis} aria-hidden="true">{labels.map((i) => <span key={i} style={{ left: `${x(i)}%` }}>{shortDate(days[i].date)}</span>)}</div>
      <p className="visually-hidden" aria-live="polite">{point && `${longDate(point.date)}: ${formatMoney(point.sales)}, ${point.orders} orders`}</p>
    </div>
  );
}

export function ColorBars({ rows }: { rows: { name: string; hex: string; sales: number; units: number }[] }) {
  const total = rows.reduce((sum, r) => sum + r.sales, 0);
  const top = Math.max(...rows.map((r) => r.sales));
  return (
    <ul className={styles.bars}>
      {rows.map((r) => {
        const detail = `${r.units} ${r.units === 1 ? "piece" : "pieces"}, ${Math.round((r.sales / total) * 100)}% of sales`;
        return (
          <li key={r.name} tabIndex={0} aria-label={`${r.name}: ${formatMoney(r.sales)}, ${detail}`}>
            <span className={styles.barName}><i style={{ background: r.hex }} />{r.name}</span>
            <span className={styles.barTrack}><i style={{ width: `${(r.sales / top) * 100}%` }} /><b>{compactMoney(r.sales)}</b></span>
            <span className={styles.barTip} aria-hidden="true"><strong>{formatMoney(r.sales)}</strong>{detail}</span>
          </li>
        );
      })}
    </ul>
  );
}

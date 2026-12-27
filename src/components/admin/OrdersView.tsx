"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { DownloadIcon, PackageIcon } from "@/components/ui/icons";
import { act, address, allStatuses, downloadUrl, notify, paymentLabels, refresh, useAdmin } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/catalog";
import type { Order, OrderStatus } from "@/lib/store";
import { useDebounced } from "@/lib/use-debounced";
import { Await, Card, DataTable, PageHead, SearchBox, Status, Tabs, type Column } from "./ui";
import styles from "./admin.module.css";

export const orderColumns: Column<Order>[] = [
  { label: "Order", cell: (o) => <Link href={`/admin/orders/${o.id}`}>{o.id}</Link> },
  { label: "Placed", cell: (o) => formatDate(o.placedAt), sort: (o) => o.placedAt, order: ["oldest", "newest"] },
  { label: "Customer", cell: (o) => `${o.customer.firstName} ${o.customer.lastName}` },
  { label: "State", cell: (o) => o.address.state },
  { label: "Status", cell: (o) => <Status>{o.status}</Status>, sort: (o) => allStatuses.indexOf(o.status) },
  { label: "Payment", cell: (o) => (o.status === "Cancelled" && o.paymentStatus === "pending" ? "Not paid" : <Status>{paymentLabels[o.paymentStatus]}</Status>) },
  { label: "Total", cell: (o) => formatMoney(o.total), sort: (o) => o.total, order: ["total-asc", "total-desc"], align: "right" },
];

export const orderPages = ["/admin/orders", "/admin/overview", "/admin/customers"];

export function OrdersView() {
  const params = useSearchParams();
  const status = allStatuses.find((s) => s === params.get("status")) ?? "";
  const payment = Object.keys(paymentLabels).find((p) => p === params.get("payment")) ?? "";
  const [query, setQuery] = useState("");
  const [listing, setListing] = useState({ page: 1, sort: "newest" });
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(query.trim());
  const filters = { status, payment, q };
  const orders = useAdmin<Order[]>(address("/admin/orders", { ...filters, ...listing, limit: 20 }));
  const counts = orders.counts;

  const startOver = () => { setSelected([]); setListing((now) => ({ ...now, page: 1 })); };
  const filter = (change: Partial<typeof filters>) => {
    startOver();
    window.history.replaceState(null, "", address("/admin/orders", { status, payment, ...change }));
  };
  const move = async (next: OrderStatus) => {
    setBusy(true);
    const answer = await act(() => api.post<{ changed: number; failed: { number: string; message: string }[] }>("/admin/orders/status", { numbers: selected, status: next }));
    if (answer) {
      const { changed, failed } = answer.data;
      const done = changed ? `${changed} ${changed === 1 ? "order" : "orders"} marked ${next.toLowerCase()}.` : failed.length ? "" : `Already ${next.toLowerCase()}.`;
      notify(failed.length ? `${done && `${done} `}${failed.length} not changed. ${failed[0].message}${failed.length > 1 ? ` And ${failed.length - 1} more.` : ""}` : done, failed.length > 0);
      setSelected(failed.map((f) => f.number));
      await refresh(...orderPages);
    }
    setBusy(false);
  };

  return (
    <>
      <PageHead title="Orders"><a className="button outline small" href={downloadUrl(address("/admin/orders.csv", filters))}><DownloadIcon size={18} />Download CSV</a></PageHead>
      <Card flush>
        <div className={styles.toolbar}>
          <Tabs label="Order status" value={status} onChange={(next) => filter({ status: next })} options={[{ value: "" as typeof status, label: "All", count: counts && Object.values(counts).reduce((a, b) => a + b, 0) }, ...allStatuses.map((s) => ({ value: s, label: s, count: counts?.[s] }))]} />
          <div className={styles.filters}>
            <select className={styles.select} aria-label="Payment" value={payment} onChange={(e) => filter({ payment: e.target.value })}>
              <option value="">Any payment</option>
              {Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <SearchBox label="Search orders" value={query} onChange={(next) => { setQuery(next); startOver(); }} />
          </div>
        </div>
        {selected.length > 0 && (
          <div className={styles.bulk}>
            <p>{selected.length} selected</p>
            {(["Packed", "On its way", "Delivered"] as const).map((s) => <button key={s} type="button" className="button outline small" disabled={busy} onClick={() => move(s)}>Mark {s.toLowerCase()}</button>)}
          </div>
        )}
        <Await from={orders}>{(rows) => (
          <DataTable label="Orders" columns={orderColumns} rows={rows} rowKey={(o) => o.id} selection={{ selected, onChange: (keys) => setSelected(keys.slice(0, 100)) }} remote={{ info: orders.page, listing, onChange: setListing }}
            empty={<EmptyState icon={<PackageIcon size={36} />} title="No orders here">{q || status || payment ? "Try another status, payment or search." : "Orders placed in the store will show up here."}</EmptyState>} />
        )}</Await>
      </Card>
    </>
  );
}

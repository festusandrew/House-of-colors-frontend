"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { DownloadIcon, PackageIcon } from "@/components/ui/icons";
import { downloadCsv } from "@/lib/admin/csv";
import { allStatuses, notify, updateStatus, useAdminOrders, type AdminOrder } from "@/lib/admin/data";
import { formatMoney } from "@/lib/catalog";
import { formatDate, type OrderStatus } from "@/lib/store";
import { Card, DataTable, PageHead, SearchBox, Status, Tabs, type Column } from "./ui";
import styles from "./admin.module.css";

const units = (order: AdminOrder) => order.lines.reduce((sum, line) => sum + line.quantity, 0);
const fullName = (order: AdminOrder) => `${order.customer.firstName} ${order.customer.lastName}`;

export const orderColumns: Column<AdminOrder>[] = [
  { label: "Order", cell: (o) => <Link href={`/admin/orders/${o.id}`}>{o.id}</Link> },
  { label: "Placed", cell: (o) => formatDate(o.placedAt), sort: (o) => o.placedAt },
  { label: "Customer", cell: fullName, sort: fullName },
  { label: "State", cell: (o) => o.address.state, sort: (o) => o.address.state },
  { label: "Status", cell: (o) => <Status>{o.status}</Status>, sort: (o) => allStatuses.indexOf(o.status) },
  { label: "Pieces", cell: units, sort: units, align: "right" },
  { label: "Total", cell: (o) => formatMoney(o.total), sort: (o) => o.total, align: "right" },
];

export function OrdersView() {
  const params = useSearchParams();
  const orders = useAdminOrders();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const status = allStatuses.find((s) => s === params.get("status")) ?? "All";
  const needle = query.trim().toLowerCase();
  const found = orders.filter((o) => !needle || `${o.id} ${fullName(o)} ${o.customer.email} ${o.address.city} ${o.address.state}`.toLowerCase().includes(needle));
  const rows = status === "All" ? found : found.filter((o) => o.status === status);
  const chosen = rows.filter((o) => selected.includes(o.id));

  const setStatus = (next: string) => {
    setSelected([]);
    window.history.replaceState(null, "", next === "All" ? "/admin/orders" : `/admin/orders?${new URLSearchParams({ status: next })}`);
  };
  const move = (next: OrderStatus) => {
    const changed = updateStatus(chosen, next);
    setSelected([]);
    notify(`${changed} ${changed === 1 ? "order" : "orders"} marked ${next.toLowerCase()}`);
  };

  return (
    <>
      <PageHead title="Orders">
        <button type="button" className="button outline small" disabled={!rows.length} onClick={() => downloadCsv("house-of-colors-orders", ["Order", "Placed", "Customer", "Email", "City", "State", "Status", "Pieces", "Subtotal", "Delivery", "Total"], rows.map((o) => [o.id, o.placedAt, fullName(o), o.customer.email, o.address.city, o.address.state, o.status, units(o), o.subtotal, o.delivery.fee, o.total]))}><DownloadIcon size={18} />Download CSV</button>
      </PageHead>
      <Card flush>
        <div className={styles.toolbar}>
          <Tabs label="Order status" value={status} onChange={setStatus} options={[{ value: "All" as string, label: "All", count: found.length }, ...allStatuses.map((s) => ({ value: s as string, label: s, count: found.filter((o) => o.status === s).length }))]} />
          <SearchBox label="Search orders" value={query} onChange={setQuery} />
        </div>
        {chosen.length > 0 && (
          <div className={styles.bulk}>
            <p>{chosen.length} selected</p>
            {(["Packed", "On its way", "Delivered"] as const).map((s) => <button key={s} type="button" className="button outline small" onClick={() => move(s)}>Mark {s.toLowerCase()}</button>)}
          </div>
        )}
        <DataTable key={status + needle} label="Orders" columns={orderColumns} rows={rows} rowKey={(o) => o.id} selection={{ selected, onChange: setSelected }}
          empty={<EmptyState icon={<PackageIcon size={36} />} title="No orders here">{needle || status !== "All" ? "Try another status or search." : "Orders placed in the store will show up here."}</EmptyState>} />
      </Card>
    </>
  );
}

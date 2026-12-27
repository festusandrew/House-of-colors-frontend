"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { DownloadIcon, UsersIcon } from "@/components/ui/icons";
import { downloadCsv } from "@/lib/admin/csv";
import { useCustomers, type Customer } from "@/lib/admin/data";
import { formatMoney } from "@/lib/catalog";
import { formatDate } from "@/lib/store";
import { Card, DataTable, PageHead, SearchBox, Tabs, type Column } from "./ui";
import styles from "./admin.module.css";

const columns: Column<Customer>[] = [
  { label: "Customer", sort: (c) => c.name, cell: (c) => <Link href={`/admin/customers/${c.id}`}>{c.name}</Link> },
  { label: "Email", cell: (c) => c.email },
  { label: "Location", sort: (c) => c.place, cell: (c) => c.place },
  { label: "Last order", sort: (c) => c.last, cell: (c) => formatDate(c.last) },
  { label: "Orders", align: "right", sort: (c) => c.orders.length, cell: (c) => c.orders.length },
  { label: "Spent", align: "right", sort: (c) => c.spent, cell: (c) => formatMoney(c.spent) },
];

export function CustomersView() {
  const customers = useCustomers();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const needle = query.trim().toLowerCase();
  const found = customers.filter((c) => !needle || `${c.name} ${c.email} ${c.place}`.toLowerCase().includes(needle));
  const groups: Record<string, Customer[]> = { All: found, Returning: found.filter((c) => c.orders.length > 1), "One order": found.filter((c) => c.orders.length === 1) };
  const rows = groups[group];
  return (
    <>
      <PageHead title="Customers">
        <button type="button" className="button outline small" disabled={!rows.length} onClick={() => downloadCsv("house-of-colors-customers", ["Name", "Email", "Location", "Orders", "Spent", "Last order"], rows.map((c) => [c.name, c.email, c.place, c.orders.length, c.spent, c.last]))}><DownloadIcon size={18} />Download CSV</button>
      </PageHead>
      <Card flush>
        <div className={styles.toolbar}>
          <Tabs label="Customer group" value={group} onChange={setGroup} options={Object.entries(groups).map(([name, list]) => ({ value: name, label: name, count: list.length }))} />
          <SearchBox label="Search customers" value={query} onChange={setQuery} />
        </div>
        <DataTable key={group + needle} label="Customers" columns={columns} rows={rows} rowKey={(c) => c.id} initialSort={{ label: "Spent", down: true }} empty={<EmptyState icon={<UsersIcon size={36} />} title="No customers here">People appear here after they order.</EmptyState>} />
      </Card>
    </>
  );
}

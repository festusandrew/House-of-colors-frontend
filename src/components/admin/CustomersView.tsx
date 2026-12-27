"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { DownloadIcon, UsersIcon } from "@/components/ui/icons";
import { address, downloadUrl, useAdmin, type Customer } from "@/lib/admin/data";
import { formatDate, formatMoney } from "@/lib/catalog";
import { useDebounced } from "@/lib/use-debounced";
import { Await, Card, DataTable, PageHead, SearchBox, type Column } from "./ui";
import styles from "./admin.module.css";

const columns: Column<Customer>[] = [
  { label: "Customer", cell: (c) => <Link href={`/admin/customers/${c.id}`}>{c.name}</Link> },
  { label: "Email", cell: (c) => c.email },
  { label: "Location", cell: (c) => c.place },
  { label: "Last order", order: [null, "recent"], cell: (c) => formatDate(c.last) },
  { label: "Orders", align: "right", order: [null, "orders"], cell: (c) => c.orders },
  { label: "Spent", align: "right", order: [null, "spent"], cell: (c) => formatMoney(c.spent) },
];

export function CustomersView() {
  const [query, setQuery] = useState("");
  const [listing, setListing] = useState({ page: 1, sort: "recent" });
  const q = useDebounced(query.trim());
  const customers = useAdmin<Customer[]>(address("/admin/customers", { ...listing, q, limit: 20 }));
  return (
    <>
      <PageHead title="Customers"><a className="button outline small" href={downloadUrl("/admin/customers.csv")}><DownloadIcon size={18} />Download CSV</a></PageHead>
      <Card flush>
        <div className={styles.toolbar}><SearchBox label="Search customers" value={query} onChange={(next) => { setQuery(next); setListing((now) => ({ ...now, page: 1 })); }} /></div>
        <Await from={customers}>{(rows) => (
          <DataTable label="Customers" columns={columns} rows={rows} rowKey={(c) => c.id} remote={{ info: customers.page, listing, onChange: setListing }} empty={<EmptyState icon={<UsersIcon size={36} />} title="No customers here">{q ? "Try another name, email or phone number." : "People appear here after they order."}</EmptyState>} />
        )}</Await>
      </Card>
    </>
  );
}

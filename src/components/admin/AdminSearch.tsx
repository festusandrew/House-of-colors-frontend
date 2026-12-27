"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { address, useAdmin } from "@/lib/admin/data";
import { messageOf } from "@/lib/api";
import { formatMoney } from "@/lib/catalog";
import { useDebounced } from "@/lib/use-debounced";
import styles from "./shell.module.css";

type Found = {
  orders: { id: string; name: string; total: number; status: string }[];
  customers: { id: string; name: string; email: string }[];
  products: { key: string; name: string; status: string }[];
};

export function AdminSearch({ onNavigate }: { onNavigate: () => void }) {
  const [query, setQuery] = useState("");
  const term = useDebounced(query.trim().slice(0, 100));
  const { data, error } = useAdmin<Found>(term.length >= 2 ? address("/admin/search", { q: term }) : null);
  const groups = data && term.length >= 2 ? [
    { title: "Orders", items: data.orders.map((o) => ({ href: `/admin/orders/${o.id}`, label: o.id, detail: `${o.name}, ${formatMoney(o.total)}, ${o.status.toLowerCase()}` })) },
    { title: "Products", items: data.products.map((p) => ({ href: `/admin/products/${p.key}`, label: p.name, detail: p.status })) },
    { title: "Customers", items: data.customers.map((c) => ({ href: `/admin/customers/${c.id}`, label: c.name, detail: c.email })) },
  ].filter((group) => group.items.length) : [];
  return (
    <div className={styles.searchPanel}>
      <div><SearchIcon size={20} /><input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Order number, product or name" aria-label="Search the admin" /></div>
      <div aria-live="polite">
        {term.length < 2 ? <p className="muted">Type at least two letters of an order number, a product or a customer’s name.</p>
          : error ? <p role="alert">{messageOf(error)}</p>
            : data && !groups.length && <p className="muted">Nothing matches “{term}”.</p>}
        {groups.map((group) => (
          <section key={group.title}><h3>{group.title}</h3><ul>{group.items.map((item) => <li key={item.href}><Link href={item.href} onClick={onNavigate}><strong>{item.label}</strong><span>{item.detail}</span></Link></li>)}</ul></section>
        ))}
      </div>
    </div>
  );
}

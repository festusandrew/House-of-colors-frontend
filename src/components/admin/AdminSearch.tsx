"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { useAdminOrders, useAdminProducts, useCustomers } from "@/lib/admin/data";
import styles from "./shell.module.css";

export function AdminSearch({ onNavigate }: { onNavigate: () => void }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const orders = useAdminOrders();
  const products = useAdminProducts();
  const customers = useCustomers();
  const match = (...text: string[]) => text.join(" ").toLowerCase().includes(needle);
  const groups = needle ? [
    { title: "Orders", items: orders.filter((o) => match(o.id, o.customer.firstName, o.customer.lastName)).slice(0, 5).map((o) => ({ href: `/admin/orders/${o.id}`, label: o.id, detail: `${o.customer.firstName} ${o.customer.lastName}, ${o.status}` })) },
    { title: "Products", items: products.filter((p) => match(p.name, p.color, p.category)).slice(0, 5).map((p) => ({ href: `/admin/products/${p.key}`, label: p.name, detail: `${p.color}, ${p.status}` })) },
    { title: "Customers", items: customers.filter((c) => match(c.name, c.email)).slice(0, 5).map((c) => ({ href: `/admin/customers/${c.id}`, label: c.name, detail: c.email })) },
  ].filter((group) => group.items.length) : [];
  return (
    <div className={styles.searchPanel}>
      <div><SearchIcon size={20} /><input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Order number, product or name" aria-label="Search the admin" /></div>
      <div aria-live="polite">
        {!needle && <p className="muted">Type an order number, a product or a customer’s name.</p>}
        {needle && !groups.length && <p className="muted">Nothing matches “{query.trim()}”.</p>}
        {groups.map((group) => (
          <section key={group.title}><h3>{group.title}</h3><ul>{group.items.map((item) => <li key={item.href}><Link href={item.href} onClick={onNavigate}><strong>{item.label}</strong><span>{item.detail}</span></Link></li>)}</ul></section>
        ))}
      </div>
    </div>
  );
}

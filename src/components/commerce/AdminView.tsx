"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { EmptyState, Notice } from "@/components/ui/EmptyState";
import { BookIcon, GridIcon, HangerIcon, LockIcon, PackageIcon, TagIcon, UsersIcon } from "@/components/ui/icons";
import { collections, formatMoney, imagePath, products, productsInCollection } from "@/lib/catalog";
import { formatDate, orderStatuses, setOrderStatus, useOrders, type OrderStatus } from "@/lib/store";
import { stories } from "@/lib/stories";
import styles from "./admin.module.css";

const tabs = [
  { id: "Orders", icon: <PackageIcon /> },
  { id: "Products", icon: <HangerIcon /> },
  { id: "Collections", icon: <GridIcon /> },
  { id: "Stories", icon: <BookIcon /> },
  { id: "Customers", icon: <UsersIcon /> },
  { id: "Promotions", icon: <TagIcon /> },
] as const;

function Table({ head, rows }: { head: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  return (
    <div className={styles.table}>
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row.key}>{row.cells.map((cell, i) => <td key={head[i]}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function AdminView() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("Orders");
  const orders = useOrders();
  const customers = [...new Map(orders.map((o) => [o.customer.email.toLowerCase(), o.customer])).entries()].map(([email, customer]) => {
    const theirs = orders.filter((o) => o.customer.email.toLowerCase() === email);
    return { email, name: `${customer.firstName} ${customer.lastName}`, orders: theirs.length, spent: theirs.reduce((sum, o) => sum + o.total, 0) };
  });

  const views: Record<typeof tab, ReactNode> = {
    Orders: orders.length ? (
      <Table head={["Order", "Placed", "Customer", "Items", "Total", "Status"]} rows={orders.map((o) => ({
        key: o.id,
        cells: [
          <strong key="id">{o.id}</strong>, formatDate(o.placedAt), `${o.customer.firstName} ${o.customer.lastName}`,
          o.lines.reduce((n, l) => n + l.quantity, 0), formatMoney(o.total),
          <select key="status" aria-label={`Status of ${o.id}`} value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value as OrderStatus)}>{orderStatuses.map((s) => <option key={s}>{s}</option>)}</select>,
        ],
      }))} />
    ) : <EmptyState icon={<PackageIcon size={36} />} title="No orders yet" action={<Link className="button" href="/shop">Place a test order</Link>}>Test orders placed in this browser appear here, and you can move them through each status.</EmptyState>,
    Products: <Table head={["Product", "Category", "Colour", "Fit", "Price", "Label"]} rows={products.map((p) => ({
      key: p.key,
      cells: [
        <Link key="p" className={styles.product} href={`/product/${p.key}`}><Image src={imagePath(p.gallery[0])} alt="" width={48} height={48} />{p.name}</Link>,
        p.category, p.color, p.fit, formatMoney(p.price), p.isNew ? "New" : p.isBestSeller ? "Bestseller" : "None",
      ],
    }))} />,
    Collections: <Table head={["Collection", "Tagline", "Pieces"]} rows={collections.map((c) => ({ key: c.slug, cells: [<Link key="c" className="text-link" href={`/collections/${c.slug}`}>{c.name}</Link>, c.tagline, productsInCollection(c.name).length] }))} />,
    Stories: <Table head={["Story", "Topic", "Summary"]} rows={stories.map((s) => ({ key: s.slug, cells: [<Link key="s" className="text-link" href={`/stories/${s.slug}`}>{s.title}</Link>, s.kicker, s.summary] }))} />,
    Customers: customers.length
      ? <Table head={["Customer", "Email", "Orders", "Order total"]} rows={customers.map((c) => ({ key: c.email, cells: [c.name, c.email, c.orders, formatMoney(c.spent)] }))} />
      : <EmptyState icon={<UsersIcon size={36} />} title="No customers yet">People appear here after they order.</EmptyState>,
    Promotions: <EmptyState icon={<TagIcon size={36} />} title="Promotions need a backend">Discount codes have to be checked on a server, so this section stays empty until one is connected.</EmptyState>,
  };

  return (
    <div className="container page">
      <h1 className="page-title">Store admin</h1>
      <Notice icon={<LockIcon size={20} />}>Preview with no sign-in: it only shows test orders from this browser. Add staff sign-in before connecting real customer data. Products, collections and stories are read-only and come from the code.</Notice>
      <div className={styles.layout}>
        <nav aria-label="Admin sections">{tabs.map((t) => <button key={t.id} type="button" aria-current={tab === t.id || undefined} onClick={() => setTab(t.id)}>{t.icon}{t.id}</button>)}</nav>
        <section aria-label={tab}><h2>{tab}</h2>{views[tab]}</section>
      </div>
    </div>
  );
}

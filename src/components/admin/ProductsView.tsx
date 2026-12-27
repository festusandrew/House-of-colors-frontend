"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { HangerIcon, PlusIcon } from "@/components/ui/icons";
import { lowSizes, productStatuses, salePrice, totalStock, useAdminCollections, useAdminProducts, useDiscounts, useSettings, type AdminProduct } from "@/lib/admin/data";
import { Card, DataTable, PageHead, Price, SearchBox, Status, Tabs, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

const baseColumns: Column<AdminProduct>[] = [
  { label: "Product", sort: (p) => p.name, cell: (p) => <span className={styles.productCell}><Thumb image={p.gallery[0]} /><Link href={`/admin/products/${p.key}`}>{p.name}</Link></span> },
  { label: "Status", sort: (p) => p.status, cell: (p) => <Status>{p.status}</Status> },
  { label: "Category", sort: (p) => p.category, cell: (p) => p.category },
  { label: "Colour", sort: (p) => p.color, cell: (p) => p.color },
];

export function ProductsView() {
  const products = useAdminProducts();
  const discounts = useDiscounts();
  const collections = useAdminCollections();
  const { lowStockLimit } = useSettings();
  const columns: Column<AdminProduct>[] = [...baseColumns, { label: "Stock", sort: (p) => totalStock(p) ?? -1, cell: (p) => {
      const total = totalStock(p);
      if (total === null) return <span className="muted">Not set</span>;
      return total === 0 ? <Status>Out of stock</Status> : lowSizes(p, lowStockLimit).length ? <span className={styles.productCell}>{total}<Status>Low stock</Status></span> : total;
    } }, {
    label: "Price", align: "right", sort: (p) => salePrice(p, discounts, collections) ?? p.price,
    cell: (p) => <Price price={p.price} sale={salePrice(p, discounts, collections)} />,
  }];
  const [status, setStatus] = useState("All");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = products.filter((p) => !needle || `${p.name} ${p.category} ${p.color} ${p.fit}`.toLowerCase().includes(needle));
  const rows = status === "All" ? found : found.filter((p) => p.status === status);
  return (
    <>
      <PageHead title="Products"><Link className="button small" href="/admin/products/new"><PlusIcon size={18} />Add product</Link></PageHead>
      <Card flush>
        <div className={styles.toolbar}>
          <Tabs label="Product status" value={status} onChange={setStatus} options={["All", ...productStatuses].map((s) => ({ value: s, label: s, count: s === "All" ? found.length : found.filter((p) => p.status === s).length }))} />
          <SearchBox label="Search products" value={query} onChange={setQuery} />
        </div>
        <DataTable key={status + needle} label="Products" columns={columns} rows={rows} rowKey={(p) => p.key} empty={<EmptyState icon={<HangerIcon size={36} />} title="No products here">Try another status or search.</EmptyState>} />
      </Card>
    </>
  );
}

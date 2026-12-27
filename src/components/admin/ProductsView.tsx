"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { HangerIcon, PlusIcon } from "@/components/ui/icons";
import { address, lowSizes, productStatuses, totalStock, useAdmin, type AdminProduct } from "@/lib/admin/data";
import { useDebounced } from "@/lib/use-debounced";
import { Await, Card, DataTable, PageHead, Price, SearchBox, Status, Tabs, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

const stockCell = (p: AdminProduct, storeLimit: number) => {
  const total = totalStock(p);
  if (total === null) return <span className="muted">Not set</span>;
  return total === 0 ? <Status>Out of stock</Status> : lowSizes(p, storeLimit).length ? <span className={styles.productCell}>{total}<Status>Low stock</Status></span> : total;
};

export function ProductsView() {
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [listing, setListing] = useState({ page: 1, sort: "newest" });
  const q = useDebounced(query.trim());
  const products = useAdmin<AdminProduct[]>(address("/admin/products", { ...listing, status, q, limit: 20 }));
  const startOver = () => setListing((now) => ({ ...now, page: 1 }));
  const columns: Column<AdminProduct>[] = [
    { label: "Product", cell: (p) => <span className={styles.productCell}><Thumb image={p.gallery[0]} /><Link href={`/admin/products/${p.key}`}>{p.name}</Link></span> },
    { label: "Status", cell: (p) => <Status>{p.status}</Status> },
    { label: "Category", cell: (p) => p.category },
    { label: "Colour", cell: (p) => p.color },
    { label: "Stock", cell: (p) => stockCell(p, products.lowStockLimit) },
    { label: "Price", align: "right", order: ["price-asc", "price-desc"], cell: (p) => <Price price={p.price} sale={p.salePrice} /> },
  ];
  return (
    <>
      <PageHead title="Products"><Link className="button small" href="/admin/products/new"><PlusIcon size={18} />Add product</Link></PageHead>
      <Card flush>
        <div className={styles.toolbar}>
          <Tabs label="Product status" value={status} onChange={(next) => { setStatus(next); startOver(); }} options={[{ value: "", label: "All" }, ...productStatuses.map((s) => ({ value: s as string, label: s }))]} />
          <SearchBox label="Search products" value={query} onChange={(next) => { setQuery(next); startOver(); }} />
        </div>
        <Await from={products}>{(rows) => (
          <DataTable label="Products" columns={columns} rows={rows} rowKey={(p) => p.key} remote={{ info: products.page, listing, onChange: setListing }}
            empty={<EmptyState icon={<HangerIcon size={36} />} title="No products here">{q || status ? "Try another status or search." : "Add your first product and it will show here."}</EmptyState>} />
        )}</Await>
      </Card>
    </>
  );
}

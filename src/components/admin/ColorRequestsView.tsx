"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { DownloadIcon, PaletteIcon } from "@/components/ui/icons";
import { downloadCsv } from "@/lib/admin/csv";
import { markColorRequest, notify, useAdminColorRequests, useAdminProducts, type AdminColorRequest } from "@/lib/admin/data";
import { palette } from "@/lib/catalog";
import { formatDate } from "@/lib/store";
import { Card, DataTable, PageHead, SearchBox, Status, Tabs, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

/** A dot for colours the store already uses. Colours typed by shoppers have none. */
function Color({ name }: { name: string }) {
  const known = palette.find((c) => c.name.toLowerCase() === name.toLowerCase());
  return <span className={styles.productCell}>{known && <span className={styles.swatch} style={{ background: known.hex }} />}{name}</span>;
}

export function ColorRequestsView() {
  const requests = useAdminColorRequests();
  const products = useAdminProducts();
  const [status, setStatus] = useState("New");
  const [query, setQuery] = useState("");
  const productOf = (key: string) => products.find((p) => p.key === key);
  const nameOf = (r: { key: string }) => productOf(r.key)?.name ?? r.key;
  const needle = query.trim().toLowerCase();
  const found = requests.filter((r) => `${nameOf(r)} ${r.color} ${r.email} ${r.note}`.toLowerCase().includes(needle));
  const groups: Record<string, AdminColorRequest[]> = { New: found.filter((r) => !r.done), Done: found.filter((r) => r.done), All: found };
  const rows = groups[status];

  const demand = new Map<string, { key: string; color: string; count: number }>();
  for (const r of requests.filter((r) => !r.done)) {
    const id = `${r.key}/${r.color.toLowerCase()}`;
    demand.set(id, { key: r.key, color: r.color, count: (demand.get(id)?.count ?? 0) + 1 });
  }
  const top = [...demand.values()].sort((a, b) => b.count - a.count).slice(0, 5);

  const columns: Column<AdminColorRequest>[] = [
    { label: "Product", sort: nameOf, cell: (r) => <span className={styles.productCell}><Thumb image={productOf(r.key)?.gallery[0]} /><Link href={`/admin/products/${r.key}`}>{nameOf(r)}</Link></span> },
    { label: "Colour wanted", sort: (r) => r.color.toLowerCase(), cell: (r) => <div className={styles.twoLine}><Color name={r.color} /><span>{r.size ? `Size ${r.size}` : "No size given"}</span></div> },
    { label: "From", sort: (r) => r.email, cell: (r) => <div className={styles.twoLine}><a href={`mailto:${r.email}?subject=${encodeURIComponent(`${nameOf(r)} in ${r.color}`)}`}>{r.email}</a><span>{formatDate(r.at)}</span></div> },
    { label: "Note", cell: (r) => (r.note ? <span className={styles.wrapCell} style={{ minWidth: 170 }}>{r.note}</span> : "None") },
    // The other tabs already say which status their rows have.
    ...(status === "All" ? [{ label: "Status", sort: (r: AdminColorRequest) => Number(r.done), cell: (r: AdminColorRequest) => <Status>{r.done ? "Done" : "New"}</Status> }] : []),
    { label: "Action", cell: (r) => <button type="button" className="text-link" aria-label={`${r.done ? "Reopen" : "Mark as done"}: ${nameOf(r)} in ${r.color} for ${r.email}`} onClick={() => { markColorRequest(r, !r.done); notify(r.done ? "Request reopened" : "Request marked as done"); }}>{r.done ? "Reopen" : "Mark as done"}</button> },
  ];

  return (
    <>
      <PageHead title="Colour requests">
        <button type="button" className="button outline small" disabled={!rows.length} onClick={() => downloadCsv("house-of-colors-colour-requests", ["Date", "Product", "Colour wanted", "Size", "Email", "Note", "Status"], rows.map((r) => [r.at, nameOf(r), r.color, r.size, r.email, r.note, r.done ? "Done" : "New"]))}><DownloadIcon size={18} />Download CSV</button>
      </PageHead>
      <div className={styles.stackCards}>
        {top.length > 0 && (
          <Card title="Most wanted">
            <ul className={styles.list}>
              {top.map((d) => (
                <li key={d.key + d.color}><Thumb image={productOf(d.key)?.gallery[0]} /><div>{nameOf(d)}<p><Color name={d.color} /></p></div><strong>{d.count} {d.count === 1 ? "request" : "requests"}</strong></li>
              ))}
            </ul>
          </Card>
        )}
        <Card flush>
          <div className={styles.toolbar}>
            <Tabs label="Request status" value={status} onChange={setStatus} options={Object.entries(groups).map(([name, list]) => ({ value: name, label: name, count: list.length }))} />
            <SearchBox label="Search requests" value={query} onChange={setQuery} />
          </div>
          <DataTable key={status + needle} label="Colour requests" columns={columns} rows={rows} rowKey={(r) => r.id} empty={<EmptyState icon={<PaletteIcon size={36} />} title="No requests here">Shoppers can ask for another colour on any product page.</EmptyState>} />
        </Card>
      </div>
    </>
  );
}

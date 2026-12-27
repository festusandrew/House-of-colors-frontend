"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { DownloadIcon, PaletteIcon } from "@/components/ui/icons";
import { downloadCsv } from "@/lib/admin/csv";
import { act, address, refresh, useAdmin, useStaff } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { formatDate, type Color } from "@/lib/catalog";
import { useDebounced } from "@/lib/use-debounced";
import { Await, Card, DataTable, PageHead, SearchBox, Status, Tabs, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

type ColorRequest = { id: string; key: string; product: string; image: string; color: string; size: string | null; email: string; note: string; handledAt: string | null; createdAt: string };
type Demand = { key: string; product: string; image: string; color: string; count: number };

const statuses = [{ value: "true", label: "New" }, { value: "false", label: "Done" }, { value: "", label: "All" }];

export function ColorRequestsView() {
  const { can } = useStaff();
  const [open, setOpen] = useState("true");
  const [query, setQuery] = useState("");
  const [listing, setListing] = useState({ page: 1, sort: "" });
  const [busy, setBusy] = useState(false);
  const q = useDebounced(query.trim());
  const requests = useAdmin<ColorRequest[]>(address("/admin/color-requests", { open, q, page: listing.page, limit: 20 }));
  const demand = useAdmin<Demand[]>("/admin/color-requests/demand");
  const known = useAdmin<{ colors: Color[] }>("/products/facets").data?.colors ?? [];
  const startOver = () => setListing({ page: 1, sort: "" });

  /** A dot for colours the store already uses. Colours typed by shoppers have none. */
  const swatch = (name: string) => {
    const match = known.find((c) => c.name.toLowerCase() === name.toLowerCase());
    return <span className={styles.productCell}>{match && <span className={styles.swatch} style={{ background: match.hex }} />}{name}</span>;
  };

  const download = () => act(async () => {
    const all: ColorRequest[] = [];
    for (let page = 1, pages = 1; page <= pages; page++) {
      const answer = await api.get<ColorRequest[]>(address("/admin/color-requests", { open, q, page, limit: 100 }));
      all.push(...answer.data);
      pages = answer.page?.pages ?? 1;
    }
    downloadCsv("house-of-colors-colour-requests", ["Date", "Product", "Colour wanted", "Size", "Email", "Note", "Status"], all.map((r) => [r.createdAt, r.product, r.color, r.size ?? "", r.email, r.note, r.handledAt ? "Done" : "New"]));
  });

  const columns: Column<ColorRequest>[] = [
    { label: "Product", cell: (r) => <span className={styles.productCell}><Thumb image={r.image} />{can("catalog") ? <Link href={`/admin/products/${r.key}`}>{r.product}</Link> : r.product}</span> },
    { label: "Colour wanted", cell: (r) => <div className={styles.twoLine}>{swatch(r.color)}<span>{r.size ? `Size ${r.size}` : "No size given"}</span></div> },
    { label: "From", cell: (r) => <div className={styles.twoLine}><a href={`mailto:${r.email}?subject=${encodeURIComponent(`${r.product} in ${r.color}`)}`}>{r.email}</a><span>{formatDate(r.createdAt)}</span></div> },
    { label: "Note", cell: (r) => (r.note ? <span className={styles.wrapCell} style={{ minWidth: 170 }}>{r.note}</span> : "None") },
    // The other tabs already say which status their rows have.
    ...(open === "" ? [{ label: "Status", cell: (r: ColorRequest) => <Status>{r.handledAt ? "Done" : "New"}</Status> }] : []),
    { label: "Action", cell: (r) => <button type="button" className="text-link" disabled={busy} aria-label={`${r.handledAt ? "Reopen" : "Mark as done"}: ${r.product} in ${r.color} for ${r.email}`} onClick={async () => {
      setBusy(true);
      if (await act(() => api.patch(`/admin/color-requests/${r.id}`, { handled: !r.handledAt }), r.handledAt ? "Request reopened" : "Request marked as done")) await refresh("/admin/color-requests");
      setBusy(false);
    }}>{r.handledAt ? "Reopen" : "Mark as done"}</button> },
  ];

  return (
    <>
      <PageHead title="Colour requests"><button type="button" className="button outline small" disabled={!requests.data?.length} onClick={download}><DownloadIcon size={18} />Download CSV</button></PageHead>
      <div className={styles.stackCards}>
        {demand.data && demand.data.length > 0 && (
          <Card title="Most wanted">
            <ul className={styles.list}>
              {demand.data.slice(0, 5).map((d) => (
                <li key={d.key + d.color}><Thumb image={d.image} /><div>{d.product}<p>{swatch(d.color)}</p></div><strong>{d.count} {d.count === 1 ? "request" : "requests"}</strong></li>
              ))}
            </ul>
          </Card>
        )}
        <Card flush>
          <div className={styles.toolbar}>
            <Tabs label="Request status" value={open} onChange={(next) => { setOpen(next); startOver(); }} options={statuses} />
            <SearchBox label="Search requests" value={query} onChange={(next) => { setQuery(next); startOver(); }} />
          </div>
          <Await from={requests}>{(rows) => <DataTable label="Colour requests" columns={columns} rows={rows} rowKey={(r) => r.id} remote={{ info: requests.page, listing, onChange: setListing }} empty={<EmptyState icon={<PaletteIcon size={36} />} title="No requests here">Shoppers can ask for another colour on any product page.</EmptyState>} />}</Await>
        </Card>
      </div>
    </>
  );
}

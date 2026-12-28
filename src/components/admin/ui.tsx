"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, SearchIcon } from "@/components/ui/icons";
import { addPhoto, address, photoTypes, useAdmin, type AdminProduct, type Loaded } from "@/lib/admin/data";
import { ApiError, messageOf, type PageInfo } from "@/lib/api";
import { formatMoney, imagePath } from "@/lib/catalog";
import { useDebounced } from "@/lib/use-debounced";
import styles from "./admin.module.css";

export function PageHead({ title, back, children }: { title: ReactNode; back?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <div className={styles.head}>
      <div>{back && <Link className={styles.back} href={back.href}><ChevronLeftIcon size={16} />{back.label}</Link>}<h1>{title}</h1></div>
      {children && <div className={styles.headActions}>{children}</div>}
    </div>
  );
}

export function Card({ title, action, flush, children }: { title?: string; action?: ReactNode; flush?: boolean; children: ReactNode }) {
  return (
    <section className={styles.card} data-flush={flush || undefined}>
      {title && <div className={styles.cardHead}><h2>{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

/** Shows a placeholder while something loads, what went wrong if it can't, and the children once it is here. */
export function Await<T>({ from, missing, children }: { from: Loaded<T>; missing?: ReactNode; children: (data: T) => ReactNode }) {
  // After a failed reload the last answer stays up, with a warning that it may be out of date.
  if (from.data !== undefined) return <>{from.error && <p role="alert" className={styles.stale}>{messageOf(from.error)} What you see may be out of date.</p>}{children(from.data)}</>;
  if (!from.error) return <div className={styles.pending} aria-busy="true"><div className="skeleton" /></div>;
  if (missing && from.error instanceof ApiError && from.error.status === 404) return <><h1 className="visually-hidden">Not found</h1>{missing}</>;
  return <div className={styles.pending}><p role="alert">{messageOf(from.error)}</p><button type="button" className="button outline small" onClick={() => from.reload()}>Try again</button></div>;
}

const tones: Record<string, string> = {
  Received: "blue", New: "blue", Done: "grey", Packed: "amber", "On its way": "amber", Delivered: "green", Cancelled: "grey",
  Live: "green", Draft: "grey", Archived: "grey", Published: "green", Visible: "green", Hidden: "grey",
  Active: "green", Scheduled: "blue", Paused: "grey", Ended: "grey", "Out of stock": "red", "Low stock": "amber",
  Paid: "green", "Awaiting payment": "amber", Refunding: "amber", Refunded: "grey", Invited: "blue", Disabled: "grey",
};
export const Status = ({ children }: { children: string }) => <span className={styles.status} data-tone={tones[children] ?? "grey"}>{children}</span>;

export function Thumb({ image, size = 44 }: { image?: string; size?: number }) {
  const box = { width: size, height: size };
  return image ? <Image className={styles.thumb} src={imagePath(image)} alt="" {...box} style={box} /> : <span className={styles.thumb} style={box} />;
}

/** The usual price, crossed out beside the sale price when there is one. */
export function Price({ price, sale }: { price: number; sale: number | null }) {
  if (sale === null || sale >= price) return <>{formatMoney(price)}</>;
  return <span className={styles.price}><s><span className="visually-hidden">Usually </span>{formatMoney(price)}</s><strong><span className="visually-hidden">On sale for </span>{formatMoney(sale)}</strong></span>;
}

export function Tabs<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string; count?: number }[]; value: T; onChange: (value: T) => void }) {
  return (
    <div className={styles.tabs} role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}{o.count !== undefined && <span>{o.count}</span>}</button>)}
    </div>
  );
}

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <div className={styles.searchBox}><SearchIcon size={20} /><input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} maxLength={100} /></div>;
}

/**
 * `sort` puts a short list, held in the browser, in order. For a list the
 * backend pages through, `order` names its own sorting: [smallest first, largest first].
 */
export type Column<T> = { label: string; cell: (row: T) => ReactNode; sort?: (row: T) => string | number; order?: [string | null, string | null]; align?: "right" };
/** Which page and order of a long list to ask the backend for. */
export type Listing = { page: number; sort: string };

export function DataTable<T>({ label, columns, rows, rowKey, empty, pageSize = 15, selection, initialSort, remote }: {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty: ReactNode;
  pageSize?: number;
  selection?: { selected: string[]; onChange: (keys: string[]) => void };
  initialSort?: { label: string; down: boolean };
  /** Present when the backend does the paging and sorting. */
  remote?: { info?: PageInfo; listing: Listing; onChange: (listing: Listing) => void };
}) {
  const [sort, setSort] = useState(initialSort ?? null);
  const [page, setPage] = useState(0);
  const by = sort && columns.find((c) => c.label === sort.label)?.sort;
  const sorted = by && !remote
    ? rows.toSorted((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); })
    : rows;
  const total = remote ? remote.info?.total ?? rows.length : rows.length;
  const size = remote?.info?.limit ?? pageSize;
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(remote ? remote.listing.page - 1 : page, pages - 1);
  const visible = remote ? rows : sorted.slice(current * size, (current + 1) * size);
  if (!total) return <>{empty}</>;

  const goTo = (next: number) => (remote ? remote.onChange({ ...remote.listing, page: next + 1 }) : setPage(next));
  const keys = visible.map(rowKey);
  const allSelected = !!selection && keys.length > 0 && keys.every((key) => selection.selected.includes(key));
  const toggle = (key: string) => selection?.onChange(selection.selected.includes(key) ? selection.selected.filter((k) => k !== key) : [...selection.selected, key]);

  const heading = (c: Column<T>) => {
    const [up, down] = c.order ?? [null, null];
    const direction = remote ? (up && remote.listing.sort === up ? "up" : down && remote.listing.sort === down ? "down" : null) : sort?.label === c.label ? (sort.down ? "down" : "up") : null;
    const press = () => {
      if (remote) return remote.onChange({ page: 1, sort: (direction === "down" ? up ?? down : down ?? up)! });
      setSort({ label: c.label, down: direction ? direction === "up" : c.align === "right" });
      setPage(0);
    };
    return (
      <th key={c.label} scope="col" data-align={c.align} aria-sort={direction ? (direction === "down" ? "descending" : "ascending") : undefined}>
        {(remote ? c.order : c.sort) ? <button type="button" onClick={press}>{c.label}{direction && (direction === "down" ? <ArrowDownIcon size={14} /> : <ArrowUpIcon size={14} />)}</button> : c.label}
      </th>
    );
  };

  return (
    <>
      <div className={styles.tableWrap}>
        <table className={styles.table} aria-label={label}>
          <thead>
            <tr>
              {selection && <th scope="col" className={styles.check}><input type="checkbox" aria-label="Select all on this page" checked={allSelected} onChange={() => selection.onChange(allSelected ? selection.selected.filter((k) => !keys.includes(k)) : [...new Set([...selection.selected, ...keys])])} /></th>}
              {columns.map(heading)}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const key = rowKey(row);
              return (
                <tr key={key} data-selected={selection?.selected.includes(key) || undefined}>
                  {selection && <td className={styles.check}><input type="checkbox" aria-label={`Select ${key}`} checked={selection.selected.includes(key)} onChange={() => toggle(key)} /></td>}
                  {columns.map((c) => <td key={c.label} data-align={c.align}>{c.cell(row)}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className={styles.pager}>
          <p>{current * size + 1}–{Math.min(total, (current + 1) * size)} of {total.toLocaleString("en-NG")}</p>
          <button type="button" className="round-button" disabled={current === 0} onClick={() => goTo(current - 1)} aria-label="Previous page"><ChevronLeftIcon size={20} /></button>
          <button type="button" className="round-button" disabled={current >= pages - 1} onClick={() => goTo(current + 1)} aria-label="Next page"><ChevronRightIcon size={20} /></button>
        </div>
      )}
    </>
  );
}

export function Confirm({ open, title, action, onConfirm, onClose, children }: { open: boolean; title: string; action: string; onConfirm: () => void; onClose: () => void; children: ReactNode }) {
  return (
    <Drawer open={open} onClose={onClose} title={title} side="center" footer={<><button type="button" className="button outline" onClick={onClose}>Go back</button><button type="button" className={`button ${styles.danger}`} onClick={() => { onConfirm(); onClose(); }}>{action}</button></>}>
      <p>{children}</p>
    </Drawer>
  );
}

/** The photos that ship with the website. */
export const photoLibrary = ["utility", "column", "midi", "pleat", "tee", "linen", "cobalt", "contrast", "dress", "essentials", "occasion", "street", "studio", "tailoring"];

/** One photo: from the website's own, or uploaded. With `optional`, an empty value means no photo. */
export function ImagePicker({ legend = "Choose a photo", name, value, optional, onChange }: { legend?: string; name: string; value: string; optional?: boolean; onChange: (image: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  // Uploads stay on offer after another photo is picked, so changing your mind doesn't lose them.
  const [uploads, setUploads] = useState<string[]>(!value || photoLibrary.includes(value) ? [] : [value]);
  return (
    <fieldset className={styles.images}>
      <legend>{legend}</legend>
      <div>
        {optional && <label><input type="radio" name={name} value="" checked={!value} onChange={() => onChange("")} /><span>None</span></label>}
        {[...uploads, ...photoLibrary].map((image) => <label key={image}><input type="radio" name={name} value={image} checked={image === value} onChange={() => onChange(image)} aria-label={photoLibrary.includes(image) ? image : "Uploaded photo"} /><Image src={imagePath(image)} alt="" width={96} height={96} /></label>)}
      </div>
      <label className={styles.upload}>
        <input type="file" accept={photoTypes.join(",")} disabled={busy} onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          setProblem("");
          const result = await addPhoto(file);
          setBusy(false);
          if ("error" in result) return setProblem(result.error);
          setUploads((all) => [result.ref, ...all]);
          onChange(result.ref);
        }} />
        {busy ? "Uploading…" : "Upload a photo"}
      </label>
      {problem && <p role="alert" className={styles.error}>{problem}</p>}
    </fieldset>
  );
}

export function CheckGroup({ legend, name, options, selected, onChange }: { legend: string; name: string; options: { value: string; label: ReactNode }[]; selected: string[]; onChange?: (value: string, on: boolean) => void }) {
  return (
    <fieldset className={styles.checks}>
      <legend>{legend}</legend>
      {options.map((o) => <label key={o.value}><input type="checkbox" name={name} value={o.value} defaultChecked={selected.includes(o.value)} onChange={(e) => onChange?.(o.value, e.target.checked)} />{o.label}</label>)}
    </fieldset>
  );
}

/** Products by key, for showing names and photos. The backend answers for up to 100 at once. */
export const useProductsByKey = (keys: string[]) => useAdmin<AdminProduct[]>(keys.length ? address("/admin/products", { limit: 100, keys: keys.slice(0, 100).join(",") }) : null);

/** Chooses products by searching, however many the store sells. */
export function ProductPicker({ legend, selected, onChange }: { legend: string; selected: string[]; onChange: (keys: string[]) => void }) {
  const [query, setQuery] = useState("");
  const term = useDebounced(query.trim());
  const results = useAdmin<AdminProduct[]>(address("/admin/products", { limit: 8, q: term }));
  const chosen = useProductsByKey(selected);
  // Names are remembered from whichever list has them, so a newly ticked product never shows as its key.
  const known = [...(chosen.data ?? []), ...(results.data ?? [])];
  const toggle = (key: string) => onChange(selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key]);
  return (
    <fieldset className={styles.picker}>
      <legend>{legend}{selected.length > 0 && ` (${selected.length})`}</legend>
      {selected.length > 0 && (
        <ul className={styles.picked}>
          {selected.slice(0, 100).map((key) => {
            const name = known.find((p) => p.key === key)?.name ?? key;
            return <li key={key}><button type="button" onClick={() => toggle(key)} aria-label={`Remove ${name}`}>{name}<CloseIcon size={14} /></button></li>;
          })}
          {selected.length > 100 && <li>and {selected.length - 100} more</li>}
        </ul>
      )}
      <SearchBox label="Find a product" value={query} onChange={setQuery} />
      <Await from={results}>{(found) => found.length ? (
        <ul className={styles.choices}>
          {found.map((p) => <li key={p.key}><label><input type="checkbox" checked={selected.includes(p.key)} onChange={() => toggle(p.key)} /><Thumb image={p.gallery[0]} size={36} /><span>{p.name}<small>{p.color}{p.status === "Live" ? "" : `, ${p.status.toLowerCase()}`}</small></span></label></li>)}
        </ul>
      ) : <p className={styles.muted}>No product matches “{term}”.</p>}</Await>
      {(results.page?.total ?? 0) > 8 && <p className={`${styles.muted} ${styles.small}`}>Showing 8 of {results.page!.total}. Search to find others.</p>}
    </fieldset>
  );
}

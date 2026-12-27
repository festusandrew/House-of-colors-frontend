"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "@/components/ui/icons";
import { usePhotoUrl } from "@/lib/admin/photos";
import { formatMoney, imagePath } from "@/lib/catalog";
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

const tones: Record<string, string> = {
  Received: "blue", New: "blue", Done: "grey", Packed: "amber", "On its way": "amber", Delivered: "green", Cancelled: "grey",
  Live: "green", Draft: "grey", Archived: "grey", Published: "green", Visible: "green", Hidden: "grey",
  Active: "green", Scheduled: "blue", Paused: "grey", Ended: "grey", "Out of stock": "red", "Low stock": "amber",
};
export const Status = ({ children }: { children: string }) => <span className={styles.status} data-tone={tones[children] ?? "grey"}>{children}</span>;

export function Thumb({ image, size = 44 }: { image?: string; size?: number }) {
  const url = usePhotoUrl(image);
  const box = { width: size, height: size };
  return url ? <Image className={styles.thumb} src={url} alt="" {...box} style={box} /> : <span className={styles.thumb} style={box} />;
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
  return <div className={styles.searchBox}><SearchIcon size={20} /><input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} /></div>;
}

export type Column<T> = { label: string; cell: (row: T) => ReactNode; sort?: (row: T) => string | number; align?: "right" };

export function DataTable<T>({ label, columns, rows, rowKey, empty, pageSize = 15, selection, initialSort }: {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty: ReactNode;
  pageSize?: number;
  selection?: { selected: string[]; onChange: (keys: string[]) => void };
  initialSort?: { label: string; down: boolean };
}) {
  const [sort, setSort] = useState(initialSort ?? null);
  const [page, setPage] = useState(0);
  const by = sort && columns.find((c) => c.label === sort.label)?.sort;
  const sorted = by
    ? rows.toSorted((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); })
    : rows;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = sorted.slice(current * pageSize, (current + 1) * pageSize);
  if (!rows.length) return <>{empty}</>;

  const keys = visible.map(rowKey);
  const allSelected = !!selection && keys.every((key) => selection.selected.includes(key));
  const toggle = (key: string) => selection?.onChange(selection.selected.includes(key) ? selection.selected.filter((k) => k !== key) : [...selection.selected, key]);

  return (
    <>
      <div className={styles.tableWrap}>
        <table className={styles.table} aria-label={label}>
          <thead>
            <tr>
              {selection && <th scope="col" className={styles.check}><input type="checkbox" aria-label="Select all on this page" checked={allSelected} onChange={() => selection.onChange(allSelected ? selection.selected.filter((k) => !keys.includes(k)) : [...new Set([...selection.selected, ...keys])])} /></th>}
              {columns.map((c) => {
                const active = sort?.label === c.label;
                return (
                  <th key={c.label} scope="col" data-align={c.align} aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}>
                    {c.sort ? <button type="button" onClick={() => { setSort({ label: c.label, down: active ? !sort.down : c.align === "right" }); setPage(0); }}>{c.label}{active && (sort.down ? <ArrowDownIcon size={14} /> : <ArrowUpIcon size={14} />)}</button> : c.label}
                  </th>
                );
              })}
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
          <p>{current * pageSize + 1}–{Math.min(rows.length, (current + 1) * pageSize)} of {rows.length}</p>
          <button type="button" className="round-button" disabled={current === 0} onClick={() => setPage(current - 1)} aria-label="Previous page"><ChevronLeftIcon size={20} /></button>
          <button type="button" className="round-button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} aria-label="Next page"><ChevronRightIcon size={20} /></button>
        </div>
      )}
    </>
  );
}

export function Confirm({ open, title, action, onConfirm, onClose, children }: { open: boolean; title: string; action: string; onConfirm: () => void; onClose: () => void; children: ReactNode }) {
  return (
    <Drawer open={open} onClose={onClose} title={title} side="center" footer={<><button type="button" className="button outline" onClick={onClose}>Keep it</button><button type="button" className={`button ${styles.danger}`} onClick={() => { onConfirm(); onClose(); }}>{action}</button></>}>
      <p>{children}</p>
    </Drawer>
  );
}

/** The photos already in the project. */
export const photoLibrary = ["utility", "column", "midi", "pleat", "tee", "linen", "cobalt", "contrast", "dress", "essentials", "occasion", "street", "studio", "tailoring"];

export function ImagePicker({ name, defaultValue, onChange }: { name: string; defaultValue: string; onChange?: (image: string) => void }) {
  return (
    <fieldset className={styles.images}>
      <legend>Choose a photo</legend>
      <div>{photoLibrary.map((image) => <label key={image}><input type="radio" name={name} value={image} defaultChecked={image === defaultValue} onChange={() => onChange?.(image)} aria-label={image} /><Image src={imagePath(image)} alt="" width={96} height={96} /></label>)}</div>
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

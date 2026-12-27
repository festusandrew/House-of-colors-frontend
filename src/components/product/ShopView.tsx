"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { useShop } from "@/components/layout/ShopProvider";
import { Accordion } from "@/components/ui/Accordion";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChevronDownIcon, CloseIcon, FilterIcon, SearchIcon } from "@/components/ui/icons";
import { Pager } from "@/components/ui/Pager";
import type { PageInfo } from "@/lib/api";
import { categories, fits, sizes, type Product } from "@/lib/catalog";
import { multiKeys, priceBands, shopTitle, sortOptions } from "@/lib/filters";
import { ProductGrid } from "./ProductGrid";
import styles from "./shop.module.css";

/** The server finds the products. Filters change the address, which asks it for a new list. */
export function ShopView({ search, products, page }: { search: string; products: Product[]; page: PageInfo }) {
  const router = useRouter();
  const { colors, collections } = useShop();
  const [loading, startTransition] = useTransition();
  // Ticks show straight away, while the new list is on its way.
  const [current, setCurrent] = useOptimistic(search);
  const params = new URLSearchParams(current);
  const [sidebar, setSidebar] = useState(true);
  const [drawer, setDrawer] = useState(false);

  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(current);
    change(next);
    next.delete("page");
    startTransition(() => {
      setCurrent(next.toString());
      router.push(next.size ? `/shop?${next}` : "/shop", { scroll: false });
    });
  };
  const toggle = (key: string, value: string) =>
    update((next) => {
      const values = next.getAll(key);
      next.delete(key);
      (values.includes(value) ? values.filter((v) => v !== value) : [...values, value]).forEach((v) => next.append(key, v));
    });
  const setOne = (key: string, value: string | null) => update((next) => (value ? next.set(key, value) : next.delete(key)));

  const chips = [
    ...collections.filter((c) => c.slug === params.get("collection")).map((c) => ({ key: "collection", value: c.slug, label: c.name })),
    ...(params.get("new") ? [{ key: "new", value: "1", label: "New arrivals" }] : []),
    ...(params.get("best") ? [{ key: "best", value: "1", label: "Bestsellers" }] : []),
    ...multiKeys.flatMap((key) =>
      params.getAll(key).map((value) => ({ key, value, label: key === "price" ? (priceBands.find((b) => b.id === value)?.label ?? value) : key === "size" ? `Size ${value}` : value })),
    ),
  ];
  const clear = () => update((next) => ["collection", "new", "best", ...multiKeys].forEach((key) => next.delete(key)));
  const category = params.get("category");
  const has = (key: string, value: string) => params.getAll(key).includes(value);

  // The panel appears in the sidebar and the phone drawer, so names need a prefix.
  const panel = (prefix: string) => {
    const check = (key: string, value: string, label: string) => (
      <label key={value} className={styles.check}>
        <input type="checkbox" name={`${prefix}-${key}`} checked={has(key, value)} onChange={() => toggle(key, value)} />{label}
      </label>
    );
    return (
      <div className={styles.filters}>
        <ul className={styles.categories}>
          <li><button type="button" aria-pressed={!category} onClick={() => setOne("category", null)}>All clothing</button></li>
          {categories.map((c) => <li key={c.name}><button type="button" aria-pressed={category === c.name} onClick={() => setOne("category", c.name)}>{c.name}</button></li>)}
        </ul>
        <Accordion title="Highlights" open>
          <label className={styles.check}><input type="checkbox" checked={!!params.get("new")} onChange={(e) => setOne("new", e.target.checked ? "1" : null)} />New arrivals</label>
          <label className={styles.check}><input type="checkbox" checked={!!params.get("best")} onChange={(e) => setOne("best", e.target.checked ? "1" : null)} />Bestsellers</label>
        </Accordion>
        <Accordion title="Colour" open>
          <div className={styles.colors}>
            {colors.map((c) => (
              <button key={c.name} type="button" aria-pressed={has("color", c.name)} onClick={() => toggle("color", c.name)}><span style={{ background: c.hex }} />{c.name}</button>
            ))}
          </div>
        </Accordion>
        <Accordion title="Size" open>
          <div className={styles.sizeOptions}>{sizes.map((s) => <button key={s} type="button" aria-pressed={has("size", s)} onClick={() => toggle("size", s)}>{s}</button>)}</div>
        </Accordion>
        <Accordion title="Fit" open>{fits.map((fit) => check("fit", fit, fit))}</Accordion>
        <Accordion title="Price" open>{priceBands.map((band) => check("price", band.id, band.label))}</Accordion>
      </div>
    );
  };

  return (
    <div className={styles.shop}>
      <div className={styles.toolbar}>
        <h1>{shopTitle(params, collections)} <span aria-live="polite">({page.total})</span></h1>
        <div>
          <button type="button" className={styles.desktopToggle} aria-expanded={sidebar} onClick={() => setSidebar(!sidebar)}>{sidebar ? "Hide filters" : "Show filters"}<FilterIcon /></button>
          <button type="button" className={styles.mobileToggle} onClick={() => setDrawer(true)}>Filters{chips.length > 0 && ` (${chips.length})`}<FilterIcon /></button>
          <label className={styles.sort}>
            <span>Sort by</span>
            <select value={params.get("sort") ?? "featured"} onChange={(e) => setOne("sort", e.target.value === "featured" ? null : e.target.value)}>
              {sortOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
            <ChevronDownIcon size={18} />
          </label>
        </div>
      </div>
      <div className={styles.layout} data-sidebar={sidebar || undefined}>
        {sidebar && <aside className={styles.sidebar} aria-label="Filters">{panel("side")}</aside>}
        <div className={styles.results} aria-busy={loading}>
          {chips.length > 0 && (
            <ul className={styles.chips}>
              {chips.map((chip) => <li key={chip.key + chip.value}><button type="button" aria-label={`Remove ${chip.label}`} onClick={() => toggle(chip.key, chip.value)}>{chip.label}<CloseIcon size={16} /></button></li>)}
              <li><button type="button" className="text-link" onClick={clear}>Clear all</button></li>
            </ul>
          )}
          {products.length ? (
            <>
              <ProductGrid products={products} />
              <Pager page={page} href={(number) => { const next = new URLSearchParams(current); next.set("page", String(number)); return `/shop?${next}`; }} />
            </>
          ) : (
            <EmptyState icon={<SearchIcon size={36} />} title="No pieces match" action={<Link className="button" href="/shop">See all clothing</Link>}>
              Try removing a filter, or search for a colour or a type of clothing.
            </EmptyState>
          )}
        </div>
      </div>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filters" footer={<><button type="button" className="button outline" onClick={clear}>Clear</button><button type="button" className="button" onClick={() => setDrawer(false)}>{loading ? "Finding pieces…" : `Show ${page.total}`}</button></>}>
        {panel("drawer")}
      </Drawer>
    </div>
  );
}

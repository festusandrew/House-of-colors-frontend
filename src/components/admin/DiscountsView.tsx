"use client";

import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, SelectField } from "@/components/ui/Field";
import { PlusIcon, TagIcon } from "@/components/ui/icons";
import { act, discountedPrice, discountStatuses, refresh, today, useAdmin, type AdminCollection, type AdminProduct, type Discount } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { Await, Card, CheckGroup, Confirm, DataTable, PageHead, Price, ProductPicker, SearchBox, Status, Tabs, Thumb, useProductsByKey, type Column } from "./ui";
import styles from "./admin.module.css";

const blank = (kind: Discount["kind"]): Discount => ({
  id: "", kind, name: "", type: "percent", value: 10, scope: kind === "sale" ? "products" : "all", targets: [],
  minimum: 0, limit: 0, oncePerCustomer: false, uses: 0, starts: today(), ends: "", paused: false, status: "Active",
});

const offer = (d: Discount) => (d.type === "percent" ? `${d.value}% off` : d.type === "amount" ? `${formatMoney(d.value)} off` : "Free delivery");

function appliesTo(d: Discount, products: AdminProduct[], collections: AdminCollection[]) {
  if (d.scope === "all") return d.kind === "sale" ? "Every product" : "Whole order";
  const names = d.targets.map((target) => (d.scope === "products" ? products.find((p) => p.key === target) : collections.find((c) => c.slug === target))?.name ?? target);
  return names.length > 2 ? `${names[0]} and ${names.length - 1} more` : names.join(" and ");
}

const reload = () => refresh("/admin/discounts", "/admin/products");

const rules = (d: Discount) => [
  d.minimum > 0 && `Orders over ${formatMoney(d.minimum)}`,
  d.kind === "code" && `Used ${d.uses.toLocaleString("en-NG")}${d.limit > 0 ? ` of ${d.limit.toLocaleString("en-NG")}` : ""} ${(d.limit || d.uses) === 1 ? "time" : "times"}`,
  d.oncePerCustomer && "Once per customer",
].filter((rule) => rule !== false);

export function DiscountsView() {
  const loaded = useAdmin<Discount[]>("/admin/discounts");
  const discounts = loaded.data ?? [];
  const collections = useAdmin<AdminCollection[]>("/admin/collections").data ?? [];
  const products = useProductsByKey([...new Set(discounts.filter((d) => d.scope === "products").flatMap((d) => d.targets.slice(0, 2)))]).data ?? [];
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Discount | null>(null);
  const [removing, setRemoving] = useState<Discount | null>(null);
  const [status, setStatus] = useState("All");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = discounts.filter((d) => d.name.toLowerCase().includes(needle));
  const rows = status === "All" ? found : found.filter((d) => d.status === status);

  const columns: Column<Discount>[] = [
    { label: "Discount", sort: (d) => d.name, cell: (d) => <div className={styles.twoLine}><strong>{d.name}</strong><span>{d.kind === "code" ? "Code" : "Automatic sale"}</span></div> },
    { label: "Offer", sort: offer, cell: (d) => <div className={styles.twoLine}>{offer(d)}<span>{appliesTo(d, products, collections)}</span></div> },
    { label: "Conditions", cell: (d) => rules(d).length ? <div className={styles.twoLine}>{rules(d).map((rule) => <span key={rule}>{rule}</span>)}</div> : "None" },
    { label: "Status", sort: (d) => d.status, cell: (d) => <Status>{d.status}</Status> },
    { label: "Dates", sort: (d) => d.starts, cell: (d) => <div className={styles.twoLine}>From {formatDate(d.starts)}<span>{d.ends ? `To ${formatDate(d.ends)}` : "No end date"}</span></div> },
    { label: "Actions", cell: (d) => (
      <span className={styles.rowActions}>
        <button type="button" className="text-link" onClick={() => setEditing(d)} aria-label={`Edit ${d.name}`}>Edit</button>
        {d.status !== "Ended" && <button type="button" className="text-link" onClick={async () => { if (await act(() => api.patch(`/admin/discounts/${d.id}`, { paused: !d.paused }), `${d.name} ${d.paused ? "resumed" : "paused"}`)) await reload(); }} aria-label={`${d.paused ? "Resume" : "Pause"} ${d.name}`}>{d.paused ? "Resume" : "Pause"}</button>}
        <button type="button" className="text-link" onClick={() => setRemoving(d)} aria-label={`Delete ${d.name}`}>Delete</button>
      </span>
    ) },
  ];

  return (
    <>
      <PageHead title="Discounts">
        <button type="button" className="button outline small" onClick={() => setEditing(blank("code"))}><PlusIcon size={18} />Create code</button>
        <button type="button" className="button small" onClick={() => setEditing(blank("sale"))}><PlusIcon size={18} />Create sale</button>
      </PageHead>
      <Card flush>
          <div className={styles.toolbar}>
            <Tabs label="Discount status" value={status} onChange={setStatus} options={["All", ...discountStatuses].map((s) => ({ value: s, label: s, count: s === "All" ? found.length : found.filter((d) => d.status === s).length }))} />
            <SearchBox label="Search discounts" value={query} onChange={setQuery} />
          </div>
          <Await from={loaded}>{() => <DataTable key={status + needle} label="Discounts" columns={columns} rows={rows} rowKey={(d) => d.id} empty={
            <EmptyState icon={<TagIcon size={36} />} title={discounts.length ? "No discounts here" : "No discounts yet"}>
              {discounts.length ? "Try another status or search." : "Create a code shoppers type at checkout, or a sale that lowers prices by itself."}
            </EmptyState>
          } />}</Await>
      </Card>
      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${editing.name}` : editing?.kind === "sale" ? "Create sale" : "Create code"} footer={<><button type="button" className="button outline" onClick={() => setEditing(null)}>Discard</button><button form="discount" className="button" disabled={busy}>Save</button></>}>
        {editing && <DiscountForm discount={editing} collections={collections} onBusy={setBusy} onSaved={() => setEditing(null)} />}
      </Drawer>
      <Confirm open={!!removing} title={`Delete ${removing?.name}?`} action="Delete" onConfirm={async () => { if (await act(() => api.delete(`/admin/discounts/${removing!.id}`), `${removing!.name} deleted`)) await reload(); }} onClose={() => setRemoving(null)}>This can’t be undone. A code that has been used can’t be deleted, so pause it instead.</Confirm>
    </>
  );
}

function DiscountForm({ discount, collections, onBusy, onSaved }: { discount: Discount; collections: AdminCollection[]; onBusy: (busy: boolean) => void; onSaved: () => void }) {
  const isSale = discount.kind === "sale";
  const [type, setType] = useState(discount.type);
  const [value, setValue] = useState(String(discount.value || ""));
  const [scope, setScope] = useState(discount.scope);
  const [targets, setTargets] = useState(discount.targets);
  const [errors, setErrors] = useState<Errors>({});
  const amount = Number(value) || 0;

  return (
    <form id="discount" className={styles.form} noValidate onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors: found } = readForm(form, { name: isSale ? "Name the sale." : "Enter a code.", starts: "Choose a start date." });
      const name = isSale ? values.name : values.name.toUpperCase();
      if (!isSale && name && !/^[A-Z0-9_-]{3,30}$/.test(name)) found.name = "Use 3 to 30 letters, numbers or dashes.";
      const most = isSale ? 95 : 100;
      if (type === "percent" && !(Number.isInteger(amount) && amount >= 1 && amount <= most)) found.value = `Enter a whole percentage from 1 to ${most}.`;
      if (type === "amount" && amount < 1) found.value = "Enter an amount above zero.";
      if (type !== "delivery" && scope !== "all" && !targets.length) found.targets = scope === "products" ? "Choose at least one product." : "Choose at least one collection.";
      if (Number(values.minimum) < 0) found.minimum = "Enter zero or more.";
      if (Number(values.limit) < 0) found.limit = "Enter zero or more.";
      if (values.ends && values.ends < values.starts) found.ends = "Choose an end date on or after the start date.";
      setErrors(found);
      if (Object.keys(found).length) return focusFirstError(form, found);
      const wholeOrder = type === "delivery" || scope === "all";
      const body = {
        kind: discount.kind, paused: discount.paused, name, type, value: type === "delivery" ? 0 : Math.round(amount),
        scope: wholeOrder ? "all" : scope, targets: wholeOrder ? [] : targets,
        minimum: Math.round(Number(values.minimum)) || 0, limit: Math.floor(Number(values.limit)) || 0,
        oncePerCustomer: new FormData(form).has("once"), starts: values.starts, ends: values.ends,
      };
      onBusy(true);
      if (await act(() => (discount.id ? api.put(`/admin/discounts/${discount.id}`, body) : api.post("/admin/discounts", body)), `${name} saved`, setErrors)) { await reload(); onSaved(); }
      onBusy(false);
    }}>
      {isSale
        ? <Field label="Sale name" name="name" defaultValue={discount.name} error={errors.name} autoComplete="off" placeholder="New year sale" />
        : <Field label="Code" name="name" defaultValue={discount.name} error={errors.name} autoComplete="off" placeholder="WELCOME10" style={{ textTransform: "uppercase" }} />}
      <SelectField label="Offer" name="type" value={type} onChange={(e) => { setType(e.target.value as Discount["type"]); setValue(""); setErrors({}); }}>
        <option value="percent">Percentage off</option>
        <option value="amount">Amount off</option>
        {!isSale && <option value="delivery">Free delivery</option>}
      </SelectField>
      {type !== "delivery" && (
        <>
          <Field label={type === "percent" ? "Percentage" : isSale ? "Amount off each piece (₦)" : "Amount (₦)"} name="value" type="number" min={1} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} error={errors.value} />
          <SelectField label="Applies to" name="scope" value={scope} onChange={(e) => { setScope(e.target.value as Discount["scope"]); setTargets([]); setErrors({}); }}>
            <option value="all">{isSale ? "Every product" : "Whole order"}</option>
            <option value="collections">Chosen collections</option>
            <option value="products">Chosen products</option>
          </SelectField>
          {scope === "products" && <ProductPicker legend="Products" selected={targets} onChange={setTargets} />}
          {scope === "collections" && <CheckGroup legend="Collections" name="targets" selected={targets} options={collections.map((c) => ({ value: c.slug, label: c.name }))} onChange={(key, on) => setTargets((all) => (on ? [...all, key] : all.filter((k) => k !== key)))} />}
          {errors.targets && <p className={styles.error} role="alert">{errors.targets}</p>}
        </>
      )}
      {isSale ? (
        <NewPrices type={type} value={amount} scope={scope} targets={targets} collections={collections} />
      ) : (
        <>
          <Field label="Minimum spend (₦)" name="minimum" type="number" min={0} inputMode="numeric" required={false} defaultValue={discount.minimum || ""} error={errors.minimum} />
          <Field label="Total uses allowed" name="limit" type="number" min={0} inputMode="numeric" required={false} defaultValue={discount.limit || ""} error={errors.limit} hint="Leave empty for no limit." />
          <CheckGroup legend="Limit" name="once" selected={discount.oncePerCustomer ? ["yes"] : []} options={[{ value: "yes", label: "Once per customer" }]} />
        </>
      )}
      <div className="pair">
        <Field label="Starts" name="starts" type="date" defaultValue={discount.starts} error={errors.starts} />
        <Field label="Ends" name="ends" type="date" required={false} defaultValue={discount.ends} error={errors.ends} />
      </div>
      {isSale && <p className={`${styles.muted} ${styles.small}`}>If a product is in two sales, the lower price is used. Shoppers see new prices within about a minute.</p>}
    </form>
  );
}

/** The first few products a sale would cover, with what they would cost. */
function NewPrices({ type, value, scope, targets, collections }: Pick<Discount, "type" | "value" | "scope" | "targets"> & { collections: AdminCollection[] }) {
  const keys = scope === "products" ? targets : [...new Set(collections.filter((c) => targets.includes(c.slug)).flatMap((c) => c.products))];
  const every = useAdmin<AdminProduct[]>(scope === "all" ? "/admin/products?limit=8" : null);
  const some = useProductsByKey(keys);
  const covered = scope === "all" ? every : some;
  const total = scope === "all" ? every.page?.total ?? 0 : keys.length;
  const shown = (keys.length || scope === "all" ? covered.data ?? [] : []).slice(0, 8);
  return (
    <div className={styles.preview}>
      <h3>New prices</h3>
      {shown.length && value > 0 ? (
        <>
          <ul className={styles.list}>{shown.map((p) => {
            const sale = discountedPrice(p.price, { type, value });
            return <li key={p.key}><Thumb image={p.gallery[0]} size={40} /><div>{p.name}{sale === null && <p>Costs too little for this sale</p>}</div><Price price={p.price} sale={sale} /></li>;
          })}</ul>
          {total > shown.length && <p style={{ marginTop: 12 }}>and {total - shown.length} more</p>}
        </>
      ) : <p>Choose an offer and what it applies to, and the new prices will show here.</p>}
    </div>
  );
}

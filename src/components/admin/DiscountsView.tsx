"use client";

import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState, Notice } from "@/components/ui/EmptyState";
import { Field, SelectField } from "@/components/ui/Field";
import { InfoIcon, PlusIcon, TagIcon } from "@/components/ui/icons";
import {
  deleteDiscount, discountCovers, discountedPrice, discountStatus, discountStatuses, isoDay, notify, saveDiscount,
  useAdminCollections, useAdminProducts, useDiscounts, type AdminCollection, type AdminProduct, type Discount,
} from "@/lib/admin/data";
import { formatMoney } from "@/lib/catalog";
import { formatDate } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { Card, CheckGroup, Confirm, DataTable, PageHead, Price, SearchBox, Status, Tabs, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

const blank = (kind: Discount["kind"]): Discount => ({
  id: "", kind, name: "", type: "percent", value: 10, scope: kind === "sale" ? "products" : "all", targets: [],
  minimum: 0, limit: 0, oncePerCustomer: false, starts: isoDay(new Date()), ends: "", paused: false,
});

const offer = (d: Discount) => (d.type === "percent" ? `${d.value}% off` : d.type === "amount" ? `${formatMoney(d.value)} off` : "Free delivery");

function appliesTo(d: Discount, products: AdminProduct[], collections: AdminCollection[]) {
  if (d.scope === "all") return d.kind === "sale" ? "Every product" : "Whole order";
  const names = d.scope === "products"
    ? products.filter((p) => d.targets.includes(p.key)).map((p) => p.name)
    : collections.filter((c) => d.targets.includes(c.slug)).map((c) => c.name);
  return names.length > 2 ? `${names[0]} and ${names.length - 1} more` : names.join(" and ");
}

const rules = (d: Discount) => [
  d.minimum > 0 && `Orders over ${formatMoney(d.minimum)}`,
  d.limit > 0 && `${d.limit.toLocaleString("en-NG")} uses in total`,
  d.oncePerCustomer && "Once per customer",
].filter((rule) => rule !== false);

export function DiscountsView() {
  const discounts = useDiscounts();
  const products = useAdminProducts();
  const collections = useAdminCollections();
  const [editing, setEditing] = useState<Discount | null>(null);
  const [removing, setRemoving] = useState<Discount | null>(null);
  const [status, setStatus] = useState("All");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = discounts.filter((d) => d.name.toLowerCase().includes(needle));
  const rows = status === "All" ? found : found.filter((d) => discountStatus(d) === status);

  const columns: Column<Discount>[] = [
    { label: "Discount", sort: (d) => d.name, cell: (d) => <div className={styles.twoLine}><strong>{d.name}</strong><span>{d.kind === "code" ? "Code" : "Automatic sale"}</span></div> },
    { label: "Offer", sort: offer, cell: (d) => <div className={styles.twoLine}>{offer(d)}<span>{appliesTo(d, products, collections)}</span></div> },
    { label: "Conditions", cell: (d) => rules(d).length ? <div className={styles.twoLine}>{rules(d).map((rule) => <span key={rule}>{rule}</span>)}</div> : "None" },
    { label: "Status", sort: discountStatus, cell: (d) => <Status>{discountStatus(d)}</Status> },
    { label: "Dates", sort: (d) => d.starts, cell: (d) => <div className={styles.twoLine}>From {formatDate(d.starts)}<span>{d.ends ? `To ${formatDate(d.ends)}` : "No end date"}</span></div> },
    { label: "Actions", cell: (d) => (
      <span className={styles.rowActions}>
        <button type="button" className="text-link" onClick={() => setEditing(d)} aria-label={`Edit ${d.name}`}>Edit</button>
        {discountStatus(d) !== "Ended" && <button type="button" className="text-link" onClick={() => { saveDiscount({ ...d, paused: !d.paused }); notify(`${d.name} ${d.paused ? "resumed" : "paused"}`); }} aria-label={`${d.paused ? "Resume" : "Pause"} ${d.name}`}>{d.paused ? "Resume" : "Pause"}</button>}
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
      <div className={styles.stackCards}>
        <Notice icon={<InfoIcon size={20} />}>Discounts are saved here but don’t change store prices or work at checkout yet. That needs a backend, so shoppers can’t invent their own.</Notice>
        <Card flush>
          <div className={styles.toolbar}>
            <Tabs label="Discount status" value={status} onChange={setStatus} options={["All", ...discountStatuses].map((s) => ({ value: s, label: s, count: s === "All" ? found.length : found.filter((d) => discountStatus(d) === s).length }))} />
            <SearchBox label="Search discounts" value={query} onChange={setQuery} />
          </div>
          <DataTable key={status + needle} label="Discounts" columns={columns} rows={rows} rowKey={(d) => d.id} empty={
            <EmptyState icon={<TagIcon size={36} />} title={discounts.length ? "No discounts here" : "No discounts yet"}>
              {discounts.length ? "Try another status or search." : "Create a code shoppers type at checkout, or a sale that lowers prices by itself."}
            </EmptyState>
          } />
        </Card>
      </div>
      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? `Edit ${editing.name}` : editing?.kind === "sale" ? "Create sale" : "Create code"} footer={<><button type="button" className="button outline" onClick={() => setEditing(null)}>Discard</button><button form="discount" className="button">Save</button></>}>
        {editing && <DiscountForm discount={editing} others={discounts.filter((d) => d.id !== editing.id)} products={products} collections={collections} onSaved={() => setEditing(null)} />}
      </Drawer>
      <Confirm open={!!removing} title={`Delete ${removing?.name}?`} action="Delete" onConfirm={() => { deleteDiscount(removing!.id); notify(`${removing!.name} deleted`); }} onClose={() => setRemoving(null)}>This can’t be undone. To stop a discount for a while, pause it instead.</Confirm>
    </>
  );
}

function DiscountForm({ discount, others, products, collections, onSaved }: { discount: Discount; others: Discount[]; products: AdminProduct[]; collections: AdminCollection[]; onSaved: () => void }) {
  const isSale = discount.kind === "sale";
  const [type, setType] = useState(discount.type);
  const [value, setValue] = useState(String(discount.value || ""));
  const [scope, setScope] = useState(discount.scope);
  const [targets, setTargets] = useState(discount.targets);
  const [errors, setErrors] = useState<Errors>({});
  const amount = Number(value) || 0;
  const covered = products.filter((p) => p.status !== "Archived" && discountCovers({ scope, targets }, p, collections));
  const options = scope === "products" ? products.map((p) => ({ value: p.key, label: p.name })) : collections.map((c) => ({ value: c.slug, label: c.name }));

  return (
    <form id="discount" className={styles.form} noValidate onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors: found } = readForm(form, { name: isSale ? "Name the sale." : "Enter a code.", starts: "Choose a start date." });
      const name = isSale ? values.name : values.name.toUpperCase();
      if (!isSale && name && !/^[A-Z0-9-]{3,20}$/.test(name)) found.name = "Use 3 to 20 letters, numbers or dashes.";
      if (others.some((d) => d.kind === discount.kind && d.name.toLowerCase() === name.toLowerCase())) found.name = isSale ? "Another sale already has this name." : "This code already exists.";
      if (type === "percent" && !(amount >= 1 && amount <= 100)) found.value = "Enter a percentage from 1 to 100.";
      if (type === "amount" && amount < 1) found.value = "Enter an amount above zero.";
      const cheapest = covered.toSorted((a, b) => a.price - b.price)[0];
      if (isSale && type === "amount" && cheapest && amount >= cheapest.price) found.value = `Enter less than ${formatMoney(cheapest.price)}, the price of ${cheapest.name}.`;
      if (type !== "delivery" && scope !== "all" && !targets.length) found.targets = scope === "products" ? "Choose at least one product." : "Choose at least one collection.";
      if (Number(values.minimum) < 0) found.minimum = "Enter zero or more.";
      if (Number(values.limit) < 0) found.limit = "Enter zero or more.";
      if (values.ends && values.ends < values.starts) found.ends = "Choose an end date on or after the start date.";
      setErrors(found);
      if (Object.keys(found).length) return focusFirstError(form, found);
      const wholeOrder = type === "delivery" || scope === "all";
      saveDiscount({
        ...discount, id: discount.id || crypto.randomUUID(), name, type, value: type === "delivery" ? 0 : amount,
        scope: wholeOrder ? "all" : scope, targets: wholeOrder ? [] : targets,
        minimum: Math.round(Number(values.minimum)) || 0, limit: Math.floor(Number(values.limit)) || 0,
        oncePerCustomer: new FormData(form).has("once"), starts: values.starts, ends: values.ends,
      });
      notify(`${name} saved`);
      onSaved();
    }}>
      {isSale
        ? <Field label="Sale name" name="name" defaultValue={discount.name} error={errors.name} autoComplete="off" placeholder="New year sale" />
        : <Field label="Code" name="name" defaultValue={discount.name} error={errors.name} autoComplete="off" placeholder="LAGOS10" style={{ textTransform: "uppercase" }} />}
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
          {scope !== "all" && <CheckGroup key={scope} legend={scope === "products" ? "Products" : "Collections"} name="targets" selected={targets} options={options} onChange={(key, on) => setTargets((all) => (on ? [...all, key] : all.filter((k) => k !== key)))} />}
          {errors.targets && <p className={styles.error} role="alert">{errors.targets}</p>}
        </>
      )}
      {isSale ? (
        <div className={styles.preview}>
          <h3>New prices</h3>
          {covered.length && amount > 0 ? (
            <ul className={styles.list}>{covered.map((p) => <li key={p.key}><Thumb image={p.gallery[0]} size={40} /><div>{p.name}</div><Price price={p.price} sale={discountedPrice(p.price, { type, value: amount })} /></li>)}</ul>
          ) : <p>Choose an offer and what it applies to, and the new prices will show here.</p>}
        </div>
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
      {isSale && <p className={`${styles.muted} ${styles.small}`}>If a product is in two sales, the lower price is used.</p>}
    </form>
  );
}

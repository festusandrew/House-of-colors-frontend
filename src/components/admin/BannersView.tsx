"use client";

import { useState } from "react";
import { Promo } from "@/components/promo/Promo";
import { PromoBar } from "@/components/promo/PromoBar";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, SelectField } from "@/components/ui/Field";
import { MegaphoneIcon, PlusIcon } from "@/components/ui/icons";
import { act, bannerStatuses, refresh, today, useAdmin, type AdminBanner, type AdminCollection, type Discount } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/catalog";
import { focusFirstError, type Errors } from "@/lib/validate";
import { Await, Card, Confirm, DataTable, ImagePicker, PageHead, Status, Tabs, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

const places = { bar: "Strip above every page", home: "Home page", shop: "Shop page" } as const;
const tones = [{ id: "ink", label: "Black", hex: "#111" }, { id: "vermilion", label: "Vermilion", hex: "#b83415" }, { id: "cobalt", label: "Cobalt", hex: "#1142b8" }, { id: "sand", label: "Sand", hex: "#efe6d6" }] as const;

const blank = (): AdminBanner => ({
  id: "", placement: "home", layout: "words", tone: "vermilion", title: "", text: "", button: "", link: "/shop", image: null, imageSize: null, code: null,
  discountId: null, discount: null, starts: today(), ends: "", paused: false, status: "Active", reason: null,
});
const reload = () => refresh("/admin/banners");

export function BannersView() {
  const loaded = useAdmin<AdminBanner[]>("/admin/banners");
  const banners = loaded.data ?? [];
  const [editing, setEditing] = useState<AdminBanner | null>(null);
  const [removing, setRemoving] = useState<AdminBanner | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("All");
  const rows = status === "All" ? banners : banners.filter((b) => b.status === status);

  const columns: Column<AdminBanner>[] = [
    { label: "Banner", sort: (b) => b.title, cell: (b) => (
      <div className={styles.productCell}>
        {b.image ? <Thumb image={b.image} /> : <span className={styles.thumb} style={{ width: 44, height: 44, background: tones.find((t) => t.id === b.tone)?.hex }} />}
        <div className={`${styles.twoLine} ${styles.wrapCell}`}><strong>{b.title}</strong><span style={{ display: "block" }}>{places[b.placement]}</span></div>
      </div>
    ) },
    { label: "Discount", sort: (b) => b.discount ?? "", cell: (b) => b.discount ?? "None" },
    { label: "Status", sort: (b) => b.status, cell: (b) => <div className={styles.twoLine}><Status>{b.status}</Status>{b.reason && <span>{b.reason}</span>}</div> },
    { label: "Dates", sort: (b) => b.starts, cell: (b) => <div className={styles.twoLine}>From {formatDate(b.starts)}<span>{b.ends ? `To ${formatDate(b.ends)}` : "No end date"}</span></div> },
    { label: "Actions", cell: (b) => (
      <span className={styles.rowActions}>
        <button type="button" className="text-link" onClick={() => setEditing(b)} aria-label={`Edit ${b.title}`}>Edit</button>
        {b.status !== "Ended" && <button type="button" className="text-link" onClick={async () => { if (await act(() => api.patch(`/admin/banners/${b.id}`, { paused: !b.paused }), b.paused ? "Banner resumed" : "Banner paused")) await reload(); }} aria-label={`${b.paused ? "Resume" : "Pause"} ${b.title}`}>{b.paused ? "Resume" : "Pause"}</button>}
        <button type="button" className="text-link" onClick={() => setRemoving(b)} aria-label={`Delete ${b.title}`}>Delete</button>
      </span>
    ) },
  ];

  return (
    <>
      <PageHead title="Banners"><button type="button" className="button small" onClick={() => setEditing(blank())}><PlusIcon size={18} />Add banner</button></PageHead>
      <Card flush>
        <div className={styles.toolbar}><Tabs label="Banner status" value={status} onChange={setStatus} options={["All", ...bannerStatuses].map((s) => ({ value: s, label: s, count: s === "All" ? banners.length : banners.filter((b) => b.status === s).length }))} /></div>
        <Await from={loaded}>{() => <DataTable key={status} label="Banners" columns={columns} rows={rows} rowKey={(b) => b.id} empty={
          <EmptyState icon={<MegaphoneIcon size={36} />} title={banners.length ? "No banners here" : "No banners yet"}>
            {banners.length ? "Try another status." : "Show off a discount or an offer at the top of the store, on the home page or on the shop page."}
          </EmptyState>
        } />}</Await>
      </Card>
      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit banner" : "Add banner"} footer={<><button type="button" className="button outline" onClick={() => setEditing(null)}>Discard</button><button form="banner" className="button" disabled={busy}>Save</button></>}>
        {editing && <BannerForm banner={editing} onBusy={setBusy} onSaved={() => setEditing(null)} />}
      </Drawer>
      <Confirm open={!!removing} title="Delete this banner?" action="Delete" onClose={() => setRemoving(null)} onConfirm={async () => { if (await act(() => api.delete(`/admin/banners/${removing!.id}`), "Banner deleted")) await reload(); }}>
        “{removing?.title}” will be gone for good. To take it down for a while, pause it instead.
      </Confirm>
    </>
  );
}

function BannerForm({ banner, onBusy, onSaved }: { banner: AdminBanner; onBusy: (busy: boolean) => void; onSaved: () => void }) {
  const collections = useAdmin<AdminCollection[]>("/admin/collections").data;
  const discounts = useAdmin<Discount[]>("/admin/discounts").data;
  const [draft, setDraft] = useState(banner);
  const [errors, setErrors] = useState<Errors>({});
  const change = (changes: Partial<AdminBanner>) => setDraft((now) => ({ ...now, ...changes }));

  const pages = [{ href: "", label: "Nothing" }, { href: "/shop", label: "The shop" }, { href: "/shop?new=1", label: "New arrivals" }, ...(collections ?? []).filter((c) => c.visible).map((c) => ({ href: `/collections/${c.slug}`, label: c.name }))];
  const [ownLink, setOwnLink] = useState(false);
  // A link that isn't one of these pages was typed in. Wait for the collections before deciding that.
  const typed = ownLink || (!!collections && !pages.some((p) => p.href === draft.link));

  const isBar = draft.placement === "bar";
  const isPicture = !isBar && draft.layout === "picture";
  const discount = discounts?.find((d) => d.id === draft.discountId);
  const preview = { ...draft, title: draft.title || "Your words here", code: discount?.kind === "code" ? discount.name : discounts ? null : draft.code };

  return (
    <form id="banner" className={styles.form} noValidate onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const found: Errors = {};
      if (!draft.title.trim()) found.title = isPicture ? "Say what the picture shows." : "Enter the main words.";
      if (isPicture && !draft.image) found.image = "Upload or choose a picture.";
      if (typed && !/^(\/(?![/\\])|https:\/\/)\S*$/.test(draft.link.trim())) found.link = "Use a page like /shop, or a full address starting with https://.";
      if (!draft.starts) found.starts = "Choose a start date.";
      if (draft.ends && draft.ends < draft.starts) found.ends = "Choose an end date on or after the start date.";
      setErrors(found);
      if (Object.keys(found).length) return focusFirstError(form, found);
      const { placement, layout, tone, title, text, button, link, image, discountId, starts, ends, paused } = draft;
      const body = { placement, layout, tone, title, text, button, link, image, discountId, starts, ends, paused };
      onBusy(true);
      if (await act(() => (banner.id ? api.put(`/admin/banners/${banner.id}`, body) : api.post("/admin/banners", body)), "Banner saved. The store shows it within about a minute.", setErrors)) { await reload(); onSaved(); }
      onBusy(false);
    }}>
      <SelectField label="Where it shows" name="placement" value={draft.placement} onChange={(e) => change({ placement: e.target.value as AdminBanner["placement"] })}>
        {Object.entries(places).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </SelectField>
      {!isBar && (
        <SelectField label="Style" name="layout" value={draft.layout} onChange={(e) => change({ layout: e.target.value as AdminBanner["layout"] })}>
          <option value="words">Words, with a photo if you like</option>
          <option value="picture">A finished picture you designed</option>
        </SelectField>
      )}
      <div className={styles.preview}>
        <h3>Preview</h3>
        {isPicture && !draft.image ? <p>Your picture will show here.</p> : <div inert>{isBar ? <PromoBar banners={[preview]} /> : <Promo banner={preview} slim={draft.placement === "shop"} />}</div>}
      </div>
      {isPicture && (
        <>
          <ImagePicker legend="Picture" name="image" value={draft.image ?? ""} onChange={(image) => change({ image, imageSize: null })} />
          {errors.image && <p className={styles.error} role="alert">{errors.image}</p>}
          <p className={`${styles.muted} ${styles.small}`}>It’s shown whole, never cropped. A wide one works best, such as 1800 × 600 pixels. Keep any words large, so they can be read on a phone.</p>
        </>
      )}
      <Field label={isPicture ? "What the picture says" : "Main words"} name="title" maxLength={90} value={draft.title} onChange={(e) => change({ title: e.target.value })} error={errors.title} autoComplete="off" placeholder="10% off this week" hint={isPicture ? "Read aloud to shoppers who can’t see it." : undefined} />
      {!isPicture && (
        <>
          <Field label="Smaller words" name="text" maxLength={200} required={false} value={draft.text} onChange={(e) => change({ text: e.target.value })} error={errors.text} autoComplete="off" />
          <fieldset>
            <legend>Colour</legend>
            <div className={styles.tones}>{tones.map((t) => <label key={t.id}><input type="radio" name="tone" value={t.id} checked={draft.tone === t.id} onChange={() => change({ tone: t.id })} /><span className={styles.swatch} style={{ background: t.hex }} />{t.label}</label>)}</div>
          </fieldset>
          {!isBar && <ImagePicker legend="Photo (optional)" name="image" optional value={draft.image ?? ""} onChange={(image) => change({ image: image || null, imageSize: null })} />}
          {errors.image && <p className={styles.error} role="alert">{errors.image}</p>}
        </>
      )}
      <SelectField label="Discount to show" name="discountId" value={draft.discountId ?? ""} onChange={(e) => change({ discountId: e.target.value || null })} error={errors.discountId} hint={draft.discountId ? "The banner hides itself while this discount can’t be used." : undefined}>
        <option value="">None</option>
        {(discounts ?? []).filter((d) => d.status !== "Ended" || d.id === draft.discountId).map((d) => <option key={d.id} value={d.id}>{d.name} ({d.kind}{d.status === "Active" ? "" : `, ${d.status.toLowerCase()}`})</option>)}
      </SelectField>
      <SelectField label="Opens when clicked" name="page" value={typed ? "own" : draft.link} onChange={(e) => { const own = e.target.value === "own"; setOwnLink(own); change({ link: own ? "" : e.target.value }); }}>
        {pages.map((p) => <option key={p.href} value={p.href}>{p.label}</option>)}
        <option value="own">Another page or website</option>
      </SelectField>
      {typed && <Field label="Address" name="link" maxLength={500} value={draft.link} onChange={(e) => change({ link: e.target.value })} error={errors.link} autoComplete="off" placeholder="/product/tee" hint="A page of this store, or a full address starting with https://." />}
      {!isPicture && (draft.link || typed) && <Field label="Button words" name="button" maxLength={30} required={false} value={draft.button} onChange={(e) => change({ button: e.target.value })} error={errors.button} autoComplete="off" placeholder="Shop now" />}
      <div className="pair">
        <Field label="Starts" name="starts" type="date" value={draft.starts} onChange={(e) => change({ starts: e.target.value })} error={errors.starts} />
        <Field label="Ends" name="ends" type="date" required={false} value={draft.ends} onChange={(e) => change({ ends: e.target.value })} error={errors.ends} />
      </div>
    </form>
  );
}

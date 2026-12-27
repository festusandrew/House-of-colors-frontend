"use client";

import Image from "next/image";
import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, SelectField, TextareaField } from "@/components/ui/Field";
import { GridIcon, PlusIcon } from "@/components/ui/icons";
import { act, refresh, useAdmin, type AdminCollection } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { imagePath } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { Await, Card, Confirm, ImagePicker, PageHead, ProductPicker, Status } from "./ui";
import styles from "./admin.module.css";

const blank: AdminCollection = { slug: "", name: "", tagline: "", image: "studio", visible: false, products: [] };
const reload = () => refresh("/admin/collections", "/admin/products");

export function CollectionsView() {
  const collections = useAdmin<AdminCollection[]>("/admin/collections");
  const [editing, setEditing] = useState<AdminCollection | null>(null);
  const [removing, setRemoving] = useState<AdminCollection | null>(null);
  const [busy, setBusy] = useState(false);
  const close = () => setEditing(null);

  return (
    <>
      <PageHead title="Collections"><button type="button" className="button small" onClick={() => setEditing(blank)}><PlusIcon size={18} />Add collection</button></PageHead>
      <Await from={collections}>{(all) => all.length ? (
        <div className={styles.tiles}>
          {all.map((c) => (
            <button key={c.slug} type="button" className={styles.tile} onClick={() => setEditing(c)}>
              <Image src={imagePath(c.image)} alt="" width={420} height={280} />
              <span><strong>{c.name}</strong><em>{c.products.length} {c.products.length === 1 ? "product" : "products"}</em><Status>{c.visible ? "Visible" : "Hidden"}</Status></span>
            </button>
          ))}
        </div>
      ) : <Card><EmptyState icon={<GridIcon size={36} />} title="No collections yet">Group products into an edit that shoppers can browse.</EmptyState></Card>}</Await>
      <Drawer open={!!editing} onClose={close} title={editing?.slug ? "Edit collection" : "Add collection"} footer={<>
        {editing?.slug ? <button type="button" className="button outline" disabled={busy} onClick={() => { setRemoving(editing); close(); }}>Delete</button> : <button type="button" className="button outline" onClick={close}>Discard</button>}
        <button form="collection" className="button" disabled={busy}>Save</button>
      </>}>
        {editing && <CollectionForm collection={editing} onBusy={setBusy} onSaved={close} />}
      </Drawer>
      <Confirm open={!!removing} title={`Delete ${removing?.name}?`} action="Delete" onClose={() => setRemoving(null)} onConfirm={async () => { if (await act(() => api.delete(`/admin/collections/${removing!.slug}`), `${removing!.name} deleted`)) await reload(); }}>
        Its products stay in the store. This can’t be undone. To take it down for a while, hide it instead.
      </Confirm>
    </>
  );
}

function CollectionForm({ collection, onBusy, onSaved }: { collection: AdminCollection; onBusy: (busy: boolean) => void; onSaved: () => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [products, setProducts] = useState(collection.products);
  const [image, setImage] = useState(collection.image);
  return (
    <form id="collection" className={styles.form} noValidate onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors: found, ok } = readForm(form, { name: "Enter a name.", tagline: "Enter a short description." });
      setErrors(found);
      if (!ok) return focusFirstError(form, found);
      const body = { name: values.name, tagline: values.tagline, image, visible: values.visible === "Visible", products };
      onBusy(true);
      const saved = await act(() => (collection.slug ? api.put(`/admin/collections/${collection.slug}`, body) : api.post("/admin/collections", body)), collection.slug ? "Collection saved" : "Collection added", setErrors);
      if (saved) { await reload(); onSaved(); }
      onBusy(false);
    }}>
      <Field label="Name" name="name" maxLength={80} defaultValue={collection.name} error={errors.name} autoComplete="off" />
      <TextareaField label="Description" name="tagline" rows={3} maxLength={200} defaultValue={collection.tagline} error={errors.tagline} />
      <SelectField label="In the store" name="visible" defaultValue={collection.visible ? "Visible" : "Hidden"}><option>Visible</option><option>Hidden</option></SelectField>
      <ProductPicker legend="Products" selected={products} onChange={setProducts} />
      {errors.products && <p className={styles.error} role="alert">{errors.products}</p>}
      <ImagePicker name="image" value={image} onChange={setImage} />
    </form>
  );
}

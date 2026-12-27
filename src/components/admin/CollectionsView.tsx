"use client";

import Image from "next/image";
import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Field, SelectField, TextareaField } from "@/components/ui/Field";
import { PlusIcon } from "@/components/ui/icons";
import { notify, saveCollection, uniqueSlug, useAdminCollections, useAdminProducts, type AdminCollection } from "@/lib/admin/data";
import { imagePath } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { CheckGroup, ImagePicker, PageHead, Status } from "./ui";
import styles from "./admin.module.css";

const blank: AdminCollection = { slug: "", name: "", tagline: "", image: "studio", visible: false };

export function CollectionsView() {
  const collections = useAdminCollections();
  const products = useAdminProducts();
  const [editing, setEditing] = useState<AdminCollection | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const open = (collection: AdminCollection) => { setErrors({}); setEditing(collection); };
  const close = () => setEditing(null);

  return (
    <>
      <PageHead title="Collections"><button type="button" className="button small" onClick={() => open(blank)}><PlusIcon size={18} />Add collection</button></PageHead>
      <div className={styles.tiles}>
        {collections.map((c) => {
          const count = products.filter((p) => p.collections.includes(c.name)).length;
          return (
            <button key={c.slug} type="button" className={styles.tile} onClick={() => open(c)}>
              <Image src={imagePath(c.image)} alt="" width={420} height={280} />
              <span><strong>{c.name}</strong><em>{count} {count === 1 ? "product" : "products"}</em><Status>{c.visible ? "Visible" : "Hidden"}</Status></span>
            </button>
          );
        })}
      </div>
      <Drawer open={!!editing} onClose={close} title={editing?.slug ? "Edit collection" : "Add collection"} footer={<><button type="button" className="button outline" onClick={close}>Discard</button><button form="collection" className="button">Save</button></>}>
        {editing && (
          <form id="collection" className={styles.form} noValidate onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const { values, errors: found } = readForm(form, { name: "Enter a name.", tagline: "Enter a short description." });
            if (collections.some((c) => c.slug !== editing.slug && c.name.toLowerCase() === values.name?.toLowerCase())) found.name = "Another collection already has this name.";
            setErrors(found);
            if (Object.keys(found).length) return focusFirstError(form, found);
            const slug = editing.slug || uniqueSlug(values.name, collections.map((c) => c.slug));
            saveCollection({ slug, name: values.name, tagline: values.tagline, image: values.image, visible: values.visible === "Visible" }, editing.name || null, new FormData(form).getAll("members").map(String), products);
            notify(editing.slug ? "Collection saved" : "Collection added");
            close();
          }}>
            <Field label="Name" name="name" defaultValue={editing.name} error={errors.name} autoComplete="off" />
            <TextareaField label="Description" name="tagline" rows={3} defaultValue={editing.tagline} error={errors.tagline} />
            <SelectField label="In the store" name="visible" defaultValue={editing.visible ? "Visible" : "Hidden"}><option>Visible</option><option>Hidden</option></SelectField>
            <CheckGroup legend="Products" name="members" selected={products.filter((p) => editing.name && p.collections.includes(editing.name)).map((p) => p.key)} options={products.map((p) => ({ value: p.key, label: p.name }))} />
            <ImagePicker name="image" defaultValue={editing.image} />
          </form>
        )}
      </Drawer>
    </>
  );
}

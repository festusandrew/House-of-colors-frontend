"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, SelectField, TextareaField } from "@/components/ui/Field";
import { HangerIcon } from "@/components/ui/icons";
import { notify, productStatuses, saveProduct, uniqueSlug, useAdminCollections, useAdminProducts, useSettings, type AdminProduct } from "@/lib/admin/data";
import { deletePhotos, usePhotoUrl } from "@/lib/admin/photos";
import { categories, fits, sizes as allSizes } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { PhotoManager } from "./PhotoManager";
import { Card, CheckGroup, PageHead, Status } from "./ui";
import styles from "./admin.module.css";

const blank: AdminProduct = {
  key: "", name: "", subtitle: "", category: "Shirts", price: 0, color: "", colorHex: "#1142b8", fit: "Relaxed",
  sizes: [...allSizes], collections: [], description: "", gallery: [], status: "Draft", stock: null,
};

function read(form: HTMLFormElement, product: AdminProduct): AdminProduct {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "").trim();
  const chosen = allSizes.filter((size) => data.getAll("sizes").includes(size));
  const counts = chosen.map((size) => [size, text(`stock-${size}`)] as const);
  return {
    ...product,
    name: text("name"), subtitle: text("subtitle"), description: text("description"),
    category: text("category") as AdminProduct["category"], fit: text("fit") as AdminProduct["fit"], status: text("status") as AdminProduct["status"],
    price: Math.round(Number(text("price"))) || 0, color: text("color"), colorHex: text("colorHex"),
    sizes: chosen, collections: data.getAll("collections").map(String),
    isNew: data.getAll("labels").includes("new"), isBestSeller: data.getAll("labels").includes("best"),
    stock: counts.some(([, count]) => count !== "") ? Object.fromEntries(counts.map(([size, count]) => [size, Math.max(0, Math.floor(Number(count) || 0))])) : null,
    lowStockLimit: text("low-stock") === "" ? null : Math.max(0, Math.floor(Number(text("low-stock")) || 0)),
  };
}

function PreviewCard({ product }: { product: AdminProduct }) {
  const image = usePhotoUrl(product.gallery[0]);
  return image ? <ProductCard product={product} image={image} sizes="360px" /> : <p className={styles.muted}>Add a photo to see the product card.</p>;
}

export function ProductEditor({ productKey }: { productKey: string }) {
  const router = useRouter();
  const products = useAdminProducts();
  const collections = useAdminCollections();
  const { lowStockLimit } = useSettings();
  const isNew = productKey === "new";
  const saved = isNew ? blank : products.find((p) => p.key === productKey);
  const [draft, setDraft] = useState<AdminProduct | null>(null);
  // Null until the photos are changed, then the unsaved list.
  const [photos, setPhotos] = useState<string[] | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  if (!saved) return <EmptyState icon={<HangerIcon size={36} />} title="Product not found" action={<Link className="button" href="/admin/products">All products</Link>}>It may have been added in another browser.</EmptyState>;
  const gallery = photos ?? saved.gallery;
  const shown = { ...(draft ?? saved), gallery };

  return (
    <>
      <PageHead title={isNew ? "Add product" : <>{saved.name}<Status>{saved.status}</Status></>} back={{ href: "/admin/products", label: "Products" }}>
        <button form="product" className="button small">{isNew ? "Add product" : "Save changes"}</button>
      </PageHead>
      <form id="product" noValidate className={styles.split} onChange={(event) => setDraft(read(event.currentTarget, saved))} onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const product = { ...read(form, saved), gallery };
        const { errors: found } = readForm(form, { name: "Enter a product name.", subtitle: "Enter a short line that says what it is.", color: "Name the colour.", description: "Describe the piece." });
        if (product.price <= 0) found.price = "Enter a price above zero.";
        if (!product.sizes.length) found.sizes = "Choose at least one size.";
        if (!gallery.length) found.photos = "Add at least one photo.";
        setErrors(found);
        if (Object.keys(found).length) return focusFirstError(form, found);
        const key = isNew ? uniqueSlug(product.name.replace(/^the /i, ""), ["new", ...products.map((p) => p.key)]) : product.key;
        saveProduct({ ...product, key });
        notify(isNew ? "Product added" : "Product saved");
        setDraft(null);
        setPhotos(null);
        void deletePhotos(saved.gallery.filter((image) => !gallery.includes(image)));
        if (isNew) { form.reset(); router.replace(`/admin/products/${key}`); }
      }}>
        <div className={styles.stackCards}>
          <Card title="Details">
            <div className={styles.form}>
              <Field label="Name" name="name" defaultValue={saved.name} error={errors.name} autoComplete="off" />
              <Field label="Short line" name="subtitle" defaultValue={saved.subtitle} error={errors.subtitle} autoComplete="off" hint="Shown under the name, for example Relaxed Open-Collar Shirt." />
              <TextareaField label="Description" name="description" rows={4} defaultValue={saved.description} error={errors.description} />
              <div className="pair">
                <SelectField label="Category" name="category" defaultValue={saved.category}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</SelectField>
                <SelectField label="Fit" name="fit" defaultValue={saved.fit}>{fits.map((f) => <option key={f}>{f}</option>)}</SelectField>
              </div>
              <div className={styles.colorRow}>
                <Field label="Colour name" name="color" defaultValue={saved.color} error={errors.color} autoComplete="off" />
                <label>Swatch<input type="color" name="colorHex" defaultValue={saved.colorHex} /></label>
              </div>
            </div>
          </Card>
          <Card title="Sizes and stock">
            <div className={styles.form}>
              <div className={styles.stock}>
                {allSizes.map((size) => (
                  <label key={size}>
                    <span><input type="checkbox" name="sizes" value={size} defaultChecked={saved.sizes.includes(size)} aria-label={`Offer size ${size}`} />{size}</span>
                    <input type="number" name={`stock-${size}`} min={0} inputMode="numeric" defaultValue={saved.stock?.[size] ?? ""} disabled={!shown.sizes.includes(size)} aria-label={`Stock for size ${size}`} />
                  </label>
                ))}
              </div>
              {errors.sizes && <p className={styles.error} role="alert">{errors.sizes}</p>}
              <p className={`${styles.muted} ${styles.small}`}>Untick a size to stop offering it.</p>
              <Field label="Low stock limit" name="low-stock" type="number" min={0} inputMode="numeric" required={false} defaultValue={saved.lowStockLimit ?? ""} placeholder={String(lowStockLimit)} hint={`Warns when a size has fewer left than this. Leave empty to use the store limit of ${lowStockLimit}.`} />
            </div>
          </Card>
          <Card title="Photos"><PhotoManager photos={gallery} error={errors.photos} onChange={(update) => setPhotos((current) => update(current ?? saved.gallery))} /></Card>
        </div>
        <div className={`${styles.stackCards} ${styles.sticky}`}>
          <Card title="Price and status">
            <div className={styles.form}>
              <Field label="Price (₦)" name="price" type="number" min={0} inputMode="numeric" defaultValue={saved.price || ""} error={errors.price} />
              <SelectField label="Status" name="status" defaultValue={saved.status}>{productStatuses.map((s) => <option key={s}>{s}</option>)}</SelectField>
              <CheckGroup legend="Labels" name="labels" selected={[saved.isNew ? "new" : "", saved.isBestSeller ? "best" : ""]} options={[{ value: "new", label: "Just in" }, { value: "best", label: "Bestseller" }]} />
              <CheckGroup legend="Collections" name="collections" selected={saved.collections} options={collections.map((c) => ({ value: c.name, label: c.name }))} />
            </div>
          </Card>
          <Card title="How it will look">
            <div inert><PreviewCard product={{ ...shown, name: shown.name || "Product name", subtitle: shown.subtitle || "Short line", color: shown.color || "Colour" }} /></div>
          </Card>
        </div>
      </form>
    </>
  );
}

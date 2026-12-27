"use client";

import { useMemo } from "react";
import { isBackendConnected } from "@/lib/api";
import { collections as catalogCollections, products as catalogProducts, type Product } from "@/lib/catalog";
import { createStore, setColorRequestDone, setOrderStatus, useColorRequests, useOrders, useStore, type ColorRequest, type Order, type OrderStatus } from "@/lib/store";
import { storeConfig } from "@/lib/store-config";
import { stories as catalogStories, type Story } from "@/lib/stories";
import { deletePhotos } from "./photos";
import { getSampleColorRequests, getSampleOrders, sampleStock } from "./sample";

/**
 * Everything the admin reads and changes. Edits are kept in this browser only
 * and do not reach the storefront. Replace the hooks and actions here with API
 * calls to connect a backend; the admin pages do not need to change.
 */

// ---- Staff session and feedback ---------------------------------------------

export type Staff = { name: string; email: string };
const staffStore = createStore<Staff | null>("hoc.admin.staff", null);
export const useStaff = () => useStore(staffStore);
export const signInStaff = (staff: Staff) => staffStore.set(() => staff);
export const signOutStaff = () => staffStore.set(() => null);

const toastStore = createStore<{ text: string; id: number } | null>(null, null);
export const useToast = () => useStore(toastStore);
export const notify = (text: string) => toastStore.set((current) => ({ text, id: (current?.id ?? 0) + 1 }));
export const dismissToast = () => toastStore.set(() => null);

const sampleStore = createStore<boolean>("hoc.admin.sample", !isBackendConnected);
export const useSampleData = () => useStore(sampleStore);
export const setSampleData = (on: boolean) => sampleStore.set(() => on);

// ---- Orders -------------------------------------------------------------------

export const allStatuses: OrderStatus[] = ["Received", "Packed", "On its way", "Delivered", "Cancelled"];
type OrderEdit = { status?: OrderStatus; note?: string; log: { at: string; text: string }[] };
export type AdminOrder = Order & { sample: boolean; note: string; log: OrderEdit["log"] };

const orderEdits = createStore<Record<string, OrderEdit>>("hoc.admin.orders", {});

export function useAdminOrders(): AdminOrder[] {
  const placed = useOrders();
  const sample = useSampleData();
  const edits = useStore(orderEdits);
  return useMemo(() => {
    const merge = (order: Order, isSample: boolean): AdminOrder => {
      const edit = edits[order.id];
      return { ...order, status: (isSample && edit?.status) || order.status, sample: isSample, note: edit?.note ?? "", log: edit?.log ?? [] };
    };
    return [...placed.map((o) => merge(o, false)), ...(sample ? getSampleOrders().map((o) => merge(o, true)) : [])]
      .sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  }, [placed, sample, edits]);
}

const editOrder = (id: string, change: (edit: OrderEdit) => OrderEdit) =>
  orderEdits.set((all) => ({ ...all, [id]: change(all[id] ?? { log: [] }) }));

export function updateStatus(orders: AdminOrder[], status: OrderStatus) {
  const changing = orders.filter((order) => order.status !== status);
  for (const order of changing) {
    // Test orders share their status with the shopper's order tracking page.
    if (!order.sample) setOrderStatus(order.id, status);
    editOrder(order.id, (edit) => ({ ...edit, status, log: [{ at: new Date().toISOString(), text: `Status changed from ${order.status} to ${status}` }, ...edit.log] }));
  }
  return changing.length;
}

export function saveNote(id: string, note: string) {
  editOrder(id, (edit) => ({ ...edit, note, log: [{ at: new Date().toISOString(), text: note ? "Note updated" : "Note removed" }, ...edit.log] }));
}

// ---- Colour requests --------------------------------------------------------------

export type AdminColorRequest = ColorRequest & { sample: boolean };
const sampleRequestEdits = createStore<Record<string, boolean>>("hoc.admin.color-requests", {});

export function useAdminColorRequests(): AdminColorRequest[] {
  const made = useColorRequests();
  const sample = useSampleData();
  const edits = useStore(sampleRequestEdits);
  return useMemo(() => [
    ...made.map((r) => ({ ...r, sample: false })),
    ...(sample ? getSampleColorRequests().map((r) => ({ ...r, sample: true, done: edits[r.id] ?? r.done })) : []),
  ], [made, sample, edits]);
}

export function markColorRequest(request: AdminColorRequest, done: boolean) {
  if (request.sample) sampleRequestEdits.set((all) => ({ ...all, [request.id]: done }));
  else setColorRequestDone(request.id, done);
}

// ---- Customers ------------------------------------------------------------------

export type Customer = { id: string; name: string; email: string; phone: string; place: string; orders: AdminOrder[]; spent: number; first: string; last: string };

/** Short id so an email address never appears in a page address. */
const customerId = (email: string) =>
  `c${([...email].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261) >>> 0).toString(36)}`;

export function useCustomers(): Customer[] {
  const orders = useAdminOrders();
  return useMemo(() => {
    const byEmail = new Map<string, AdminOrder[]>();
    for (const order of orders) {
      const email = order.customer.email.toLowerCase();
      byEmail.set(email, [...(byEmail.get(email) ?? []), order]);
    }
    return [...byEmail].map(([email, theirs]) => {
      const latest = theirs[0];
      return {
        id: customerId(email),
        name: `${latest.customer.firstName} ${latest.customer.lastName}`,
        email,
        phone: latest.customer.phone,
        place: `${latest.address.city}, ${latest.address.state}`,
        orders: theirs,
        spent: theirs.reduce((sum, order) => sum + (order.status === "Cancelled" ? 0 : order.total), 0),
        first: theirs.at(-1)!.placedAt,
        last: latest.placedAt,
      };
    });
  }, [orders]);
}

// ---- Products ----------------------------------------------------------------------

export const productStatuses = ["Live", "Draft", "Archived"] as const;
export type AdminProduct = Product & {
  status: (typeof productStatuses)[number];
  /** Null means nobody has entered stock yet. */
  stock: Record<string, number> | null;
  /** Warns when a size has fewer left than this. Null or missing uses the limit in Settings. */
  lowStockLimit?: number | null;
};

const productStore = createStore<Record<string, AdminProduct>>("hoc.admin.products", {});

export function useAdminProducts(): AdminProduct[] {
  const saved = useStore(productStore);
  const sample = useSampleData();
  return useMemo(() => {
    const base = catalogProducts.map((p): AdminProduct => saved[p.key] ?? {
      ...p,
      status: "Live",
      stock: sample ? Object.fromEntries(p.sizes.map((size) => [size, sampleStock(p.key, size)])) : null,
    });
    const added = Object.values(saved).filter((p) => !catalogProducts.some((c) => c.key === p.key));
    return [...added, ...base];
  }, [saved, sample]);
}

export const saveProduct = (product: AdminProduct) => productStore.set((all) => ({ ...all, [product.key]: product }));
export const totalStock = (product: AdminProduct) => product.stock && product.sizes.reduce((sum, size) => sum + (product.stock?.[size] ?? 0), 0);
/** Sizes with fewer left than the product's own limit, or the store's when it has none. */
export const lowSizes = (product: AdminProduct, storeLimit: number) =>
  product.stock ? product.sizes.filter((size) => (product.stock?.[size] ?? 0) < (product.lowStockLimit ?? storeLimit)) : [];

// ---- Collections, stories, discounts ------------------------------------------------

export type AdminCollection = { slug: string; name: string; tagline: string; image: string; visible: boolean };
const collectionStore = createStore<Record<string, AdminCollection>>("hoc.admin.collections", {});
export function useAdminCollections(): AdminCollection[] {
  const saved = useStore(collectionStore);
  return useMemo(() => {
    const base = catalogCollections.map((c) => saved[c.slug] ?? { ...c, visible: true });
    return [...base, ...Object.values(saved).filter((c) => !catalogCollections.some((x) => x.slug === c.slug))];
  }, [saved]);
}

/** Saves a collection and which products belong to it. */
export function saveCollection(collection: AdminCollection, previousName: string | null, memberKeys: string[], products: AdminProduct[]) {
  collectionStore.set((all) => ({ ...all, [collection.slug]: collection }));
  for (const product of products) {
    const others = product.collections.filter((name) => name !== previousName && name !== collection.name);
    const next = memberKeys.includes(product.key) ? [...others, collection.name] : others;
    if (next.length !== product.collections.length || next.some((name) => !product.collections.includes(name))) saveProduct({ ...product, collections: next });
  }
}

export type AdminStory = Story & { published: boolean };
const storyStore = createStore<Record<string, AdminStory>>("hoc.admin.stories", {});
export function useAdminStories(): AdminStory[] {
  const saved = useStore(storyStore);
  return useMemo(() => {
    const base = catalogStories.map((s) => saved[s.slug] ?? { ...s, published: true });
    return [...Object.values(saved).filter((s) => !catalogStories.some((x) => x.slug === s.slug)), ...base];
  }, [saved]);
}
export const saveStory = (story: AdminStory) => storyStore.set((all) => ({ ...all, [story.slug]: story }));

/**
 * A code is typed in at checkout. A sale lowers prices by itself, with no code.
 * Dates are whole days (YYYY-MM-DD), and the end date is included.
 */
export type Discount = {
  id: string;
  kind: "code" | "sale";
  /** The code itself, or the name staff give a sale. */
  name: string;
  type: "percent" | "amount" | "delivery";
  value: number;
  scope: "all" | "collections" | "products";
  /** Collection slugs or product keys, depending on the scope. */
  targets: string[];
  minimum: number;
  /** Total uses allowed. Zero means no limit. */
  limit: number;
  oncePerCustomer: boolean;
  starts: string;
  ends: string;
  paused: boolean;
};
const discountStore = createStore<Discount[]>("hoc.admin.discounts", []);
export const useDiscounts = () => useStore(discountStore);
export const saveDiscount = (discount: Discount) =>
  discountStore.set((all) => (all.some((d) => d.id === discount.id) ? all.map((d) => (d.id === discount.id ? discount : d)) : [discount, ...all]));
export const deleteDiscount = (id: string) => discountStore.set((all) => all.filter((d) => d.id !== id));

export const isoDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const discountStatuses = ["Active", "Scheduled", "Paused", "Ended"] as const;
export function discountStatus(discount: Discount): (typeof discountStatuses)[number] {
  const today = isoDay(new Date());
  if (discount.ends && discount.ends < today) return "Ended";
  if (discount.paused) return "Paused";
  return discount.starts > today ? "Scheduled" : "Active";
}

export function discountCovers({ scope, targets }: Pick<Discount, "scope" | "targets">, product: AdminProduct, collections: AdminCollection[]) {
  if (scope === "all") return true;
  if (scope === "products") return targets.includes(product.key);
  return collections.some((c) => targets.includes(c.slug) && product.collections.includes(c.name));
}

export const discountedPrice = (price: number, { type, value }: Pick<Discount, "type" | "value">) =>
  Math.max(0, Math.round(type === "percent" ? price * (1 - value / 100) : type === "amount" ? price - value : price));

/** Price after the best active sale, or null when the product is not on sale. */
export function salePrice(product: AdminProduct, discounts: Discount[], collections: AdminCollection[]) {
  const prices = discounts
    .filter((d) => d.kind === "sale" && discountStatus(d) === "Active" && discountCovers(d, product, collections))
    .map((d) => discountedPrice(product.price, d));
  return prices.length ? Math.min(...prices) : null;
}

// ---- Settings ------------------------------------------------------------------------

export type Settings = Pick<typeof storeConfig, "supportEmail" | "returnsWindowDays" | "delivery"> & { lowStockLimit: number };
const defaultSettings: Settings = {
  lowStockLimit: 5,
  supportEmail: storeConfig.supportEmail,
  returnsWindowDays: storeConfig.returnsWindowDays,
  delivery: storeConfig.delivery,
};
const settingsStore = createStore<Settings>("hoc.admin.settings", defaultSettings);
/** Defaults fill in anything missing from settings saved by an older version. */
export function useSettings(): Settings {
  const saved = useStore(settingsStore);
  return useMemo(() => ({ ...defaultSettings, ...saved }), [saved]);
}
export const saveSettings = (settings: Settings) => settingsStore.set(() => settings);

/** Discards admin edits. Test orders placed in the shop are left alone. */
export function resetAdminEdits() {
  void deletePhotos(Object.values(productStore.read()).flatMap((product) => product.gallery));
  orderEdits.set(() => ({}));
  sampleRequestEdits.set(() => ({}));
  productStore.set(() => ({}));
  collectionStore.set(() => ({}));
  storyStore.set(() => ({}));
  discountStore.set(() => []);
  settingsStore.set(settingsStore.initial);
}

export const slugify = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Adds -2, -3 and so on until the slug is free. */
export function uniqueSlug(text: string, taken: string[]) {
  const base = slugify(text) || "untitled";
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

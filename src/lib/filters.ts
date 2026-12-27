import type { Collection } from "./catalog";

/** The same ids as the backend. */
export const priceBands = [
  { id: "under-40", label: "Under ₦40,000" },
  { id: "40-60", label: "₦40,000 – ₦60,000" },
  { id: "over-60", label: "Over ₦60,000" },
];

export const sortOptions = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

/** URL keys that can hold several values, such as ?size=S&size=M. */
export const multiKeys = ["color", "size", "fit", "price"] as const;

type Params = Pick<URLSearchParams, "get" | "getAll">;

/** Turns the shop page's address into a request to the backend, dropping anything it would refuse. */
export function shopQuery(params: Params) {
  const query = new URLSearchParams();
  const allowed = { price: priceBands.map((b) => b.id), size: null, color: null, fit: null };
  for (const key of multiKeys) {
    for (const value of params.getAll(key).slice(0, 30)) if (value.length <= (key === "size" ? 10 : 80) && (allowed[key]?.includes(value) ?? true)) query.append(key, value);
  }
  const q = params.get("q")?.trim().slice(0, 100);
  if (q) query.set("q", q);
  const category = params.get("category");
  if (category && category.length <= 80) query.set("category", category);
  const collection = params.get("collection");
  if (collection && /^[a-z0-9-]{1,80}$/.test(collection)) query.set("collection", collection);
  if (params.get("new")) query.set("new", "1");
  if (params.get("best")) query.set("best", "1");
  const sort = params.get("sort");
  if (sortOptions.some((o) => o.id === sort)) query.set("sort", sort!);
  const page = Number(params.get("page"));
  if (Number.isInteger(page) && page > 1 && page <= 1000) query.set("page", String(page));
  return query.toString();
}

export function shopTitle(params: Params, collections: Collection[] = []) {
  const query = params.get("q")?.trim();
  if (query) return `Results for “${query}”`;
  const category = params.get("category");
  if (category) return category;
  const collection = collections.find((c) => c.slug === params.get("collection"));
  if (collection) return collection.name;
  if (params.get("new")) return "New Arrivals";
  if (params.get("best")) return "Bestsellers";
  const colors = params.getAll("color");
  if (colors.length === 1) return colors[0];
  return "All Clothing";
}

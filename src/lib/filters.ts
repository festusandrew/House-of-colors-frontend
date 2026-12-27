import { products, type Product } from "./catalog";

export const priceBands = [
  { id: "under-40", label: "Under ₦40,000", min: 0, max: 39999 },
  { id: "40-60", label: "₦40,000 – ₦60,000", min: 40000, max: 60000 },
  { id: "over-60", label: "Over ₦60,000", min: 60001, max: Infinity },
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

export function searchProducts(query: string): Product[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products.filter((p) => {
    const text = [p.name, p.subtitle, p.category, p.color, p.fit, p.description, ...p.collections].join(" ").toLowerCase();
    return words.every((word) => text.includes(word) || (word.length > 3 && text.includes(word.replace(/s$/, ""))));
  });
}

export function filterProducts(params: Params): Product[] {
  const query = params.get("q")?.trim() ?? "";
  const category = params.get("category");
  const colors = params.getAll("color");
  const sizes = params.getAll("size");
  const fits = params.getAll("fit");
  const bands = priceBands.filter((band) => params.getAll("price").includes(band.id));

  const result = (query ? searchProducts(query) : products).filter(
    (p) =>
      (!category || p.category === category) &&
      (!params.get("new") || p.isNew) &&
      (!params.get("best") || p.isBestSeller) &&
      (!colors.length || colors.includes(p.color)) &&
      (!sizes.length || sizes.some((size) => p.sizes.includes(size))) &&
      (!fits.length || fits.includes(p.fit)) &&
      (!bands.length || bands.some((band) => p.price >= band.min && p.price <= band.max)),
  );

  switch (params.get("sort")) {
    case "newest": return result.toSorted((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    case "price-asc": return result.toSorted((a, b) => a.price - b.price);
    case "price-desc": return result.toSorted((a, b) => b.price - a.price);
    default: return result;
  }
}

export function shopTitle(params: Params) {
  const query = params.get("q")?.trim();
  if (query) return `Results for “${query}”`;
  const category = params.get("category");
  if (category) return category;
  if (params.get("new")) return "New Arrivals";
  if (params.get("best")) return "Bestsellers";
  const colors = params.getAll("color");
  if (colors.length === 1) return colors[0];
  return "All Clothing";
}

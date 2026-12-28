import { cacheLife } from "next/cache";
import { API_URL, type Payload } from "./api";
import type { Banner, Collection, Color, Product, Story } from "./catalog";
import type { StoreSettings } from "./store-config";

/**
 * What the shop pages read, on the server. Answers are kept for a minute and
 * shared by every visitor, so a busy day costs the backend very little, and
 * changes made in the admin appear on the site within about a minute.
 */

// With API_URL set, the public address is this website passing requests on. Go straight to the backend instead.
const base = (process.env.API_URL || API_URL).replace(/\/$/, "");

async function load<T>(path: string): Promise<Payload<T> | null> {
  "use cache";
  cacheLife("minutes");
  let response: Response;
  try {
    response = await fetch(`${base}${path}`);
  } catch {
    throw new Error(`Could not reach the backend at ${base}. Start it, or set NEXT_PUBLIC_API_URL to where it runs.`);
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The backend answered ${response.status} for ${path}`);
  return response.json();
}

export async function listProducts(query: Record<string, string> | URLSearchParams | string) {
  const { data, page } = (await load<Product[]>(`/products?${new URLSearchParams(query)}`))!;
  return { products: data, page: page! };
}

export const getProduct = async (key: string) => (await load<{ product: Product; related: Product[] }>(`/products/${encodeURIComponent(key)}`))?.data ?? null;

/** Products by key, in the order asked for. Any that are no longer sold are left out. */
export async function getProducts(keys: string[]) {
  if (!keys.length) return [];
  const { products } = await listProducts({ keys: keys.join(","), limit: "100" });
  return keys.flatMap((key) => products.find((p) => p.key === key) ?? []);
}

export const getCollections = async () => (await load<Collection[]>("/collections"))!.data;

export async function getCollection(slug: string) {
  const found = await load<{ collection: Collection; products: Product[] }>(`/collections/${encodeURIComponent(slug)}`);
  return found && { ...found.data, total: found.page!.total };
}

export const getStories = async () => (await load<Story[]>("/stories"))!.data;
export const getStory = async (slug: string) => (await load<{ story: Story }>(`/stories/${encodeURIComponent(slug)}`))?.data.story ?? null;
export const getColors = async () => (await load<{ colors: Color[] }>("/products/facets"))!.data.colors;
export const getSettings = async () => (await load<StoreSettings>("/settings"))!.data;

/** Banners running today, newest first. */
export const getBanners = async (placement: Banner["placement"]) => (await load<Banner[]>("/banners"))!.data.filter((b) => b.placement === placement);

export type ShopInfo = { collections: Collection[]; colors: Color[]; settings: StoreSettings };

/** What the header, footer and forms need on every page. */
export async function getShopInfo(): Promise<ShopInfo> {
  const [collections, colors, settings] = await Promise.all([getCollections(), getColors(), getSettings()]);
  return { collections, colors, settings };
}

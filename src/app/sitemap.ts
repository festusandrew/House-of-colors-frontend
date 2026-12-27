import type { MetadataRoute } from "next";
import { getCollections, getStories, listProducts } from "@/lib/shop";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [first, collections, stories] = await Promise.all([listProducts({ limit: "100" }), getCollections(), getStories()]);
  const rest = await Promise.all(Array.from({ length: first.page.pages - 1 }, (_, i) => listProducts({ limit: "100", page: String(i + 2) })));
  return [
    "", "/shop", "/collections", "/stories", "/about", "/help", "/shipping", "/size-guide", "/newsletter", "/track-order", "/privacy", "/terms",
    ...[first, ...rest].flatMap((list) => list.products.map((p) => `/product/${p.key}`)),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...stories.map((s) => `/stories/${s.slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}

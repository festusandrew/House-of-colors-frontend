import type { MetadataRoute } from "next";
import { collections, products } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";
import { stories } from "@/lib/stories";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "", "/shop", "/collections", "/stories", "/about", "/help", "/shipping", "/size-guide", "/newsletter", "/track-order", "/privacy", "/terms",
    ...products.map((p) => `/product/${p.key}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...stories.map((s) => `/stories/${s.slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}

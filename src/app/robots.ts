import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (process.env.HIDE_FROM_SEARCH === "true") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/bag", "/checkout", "/favourites"] }, sitemap: `${siteUrl}/sitemap.xml` };
}

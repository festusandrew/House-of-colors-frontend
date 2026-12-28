import type { Metadata } from "next";
import { PromoList } from "@/components/promo/Promo";
import { ShopView } from "@/components/product/ShopView";
import { shopQuery, shopTitle } from "@/lib/filters";
import { getBanners, getCollections, listProducts } from "@/lib/shop";

export const instant = false;

function toParams(input: Record<string, string | string[] | undefined>) {
  return new URLSearchParams(Object.entries(input).flatMap(([key, value]) => [value ?? []].flat().map((v) => [key, v])));
}

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  return { title: shopTitle(toParams(await searchParams), await getCollections()) };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const params = toParams(await searchParams);
  const [{ products, page }, banners] = await Promise.all([listProducts(shopQuery(params)), getBanners("shop")]);
  return <><PromoList banners={banners} slim /><ShopView search={params.toString()} products={products} page={page} /></>;
}

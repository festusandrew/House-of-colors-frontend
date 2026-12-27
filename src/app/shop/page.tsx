import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/product/ShopView";
import { shopTitle } from "@/lib/filters";

export const instant = false;

function toParams(input: Record<string, string | string[] | undefined>) {
  return new URLSearchParams(Object.entries(input).flatMap(([key, value]) => [value ?? []].flat().map((v) => [key, v])));
}

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  return { title: shopTitle(toParams(await searchParams)) };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  // Reading the URL here renders the filtered list on the server; the view then
  // updates instantly in the browser as filters change.
  await searchParams;
  return <Suspense><ShopView /></Suspense>;
}

"use client";

import { createContext, use, type ReactNode } from "react";
import { SWRConfig } from "swr";
import { worthRetrying } from "@/lib/api";
import type { ShopInfo } from "@/lib/shop";

const ShopContext = createContext<ShopInfo | null>(null);

export function ShopProvider({ value, children }: { value: ShopInfo; children: ReactNode }) {
  return <SWRConfig value={{ shouldRetryOnError: worthRetrying }}><ShopContext value={value}>{children}</ShopContext></SWRConfig>;
}

/** Collections, colours and store settings, loaded by the server for every shop page. */
export function useShop() {
  const shop = use(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider above it");
  return shop;
}

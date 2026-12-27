import type { ReactNode } from "react";
import { getShopInfo } from "@/lib/shop";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ShopProvider } from "./ShopProvider";

/** Header and footer around every shop page. The admin has its own shell. */
export async function StoreChrome({ children }: { children: ReactNode }) {
  const shop = await getShopInfo();
  return (
    <ShopProvider value={shop}>
      <a className="button skip-link" href="#content">Skip to content</a>
      <Header />
      <main id="content">{children}</main>
      <Footer colors={shop.colors} />
    </ShopProvider>
  );
}

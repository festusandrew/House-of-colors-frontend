import type { ReactNode } from "react";
import { PromoBar } from "@/components/promo/PromoBar";
import { getBanners, getShopInfo } from "@/lib/shop";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ShopProvider } from "./ShopProvider";

/** Header and footer around every shop page. The admin has its own shell. */
export async function StoreChrome({ children }: { children: ReactNode }) {
  const [shop, offers] = await Promise.all([getShopInfo(), getBanners("bar")]);
  return (
    <ShopProvider value={shop}>
      <a className="button skip-link" href="#content">Skip to content</a>
      {offers.length > 0 && <PromoBar banners={offers} />}
      <Header />
      <main id="content">{children}</main>
      <Footer colors={shop.colors} />
    </ShopProvider>
  );
}

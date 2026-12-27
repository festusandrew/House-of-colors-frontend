import type { Metadata } from "next";
import { BagView } from "@/components/commerce/BagView";
import { ProductCard } from "@/components/product/ProductCard";
import { Carousel } from "@/components/ui/Carousel";
import { listProducts } from "@/lib/shop";

export const metadata: Metadata = { title: "Bag", robots: { index: false } };

export default async function Page() {
  const { products } = await listProducts({ limit: "8" });
  return (
    <BagView suggestions={products.length > 0 && (
      <Carousel title="You might also like">{products.map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}</Carousel>
    )} />
  );
}

import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/catalog";

export const instant = false;

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "";
  const filtered = category ? products.filter((p) => p.category === category) : products;
  return (
    <section className="section">
      <p className="eyebrow">Shop</p>
      <h1>{category || "All Clothing"}</h1>
      <div className="product-grid">{filtered.map((p) => <ProductCard key={p.key} product={p} />)}</div>
    </section>
  );
}

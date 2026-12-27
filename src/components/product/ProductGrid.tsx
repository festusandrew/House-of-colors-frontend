import type { Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products }: { products: Product[] }) {
  return <ul className="product-grid">{products.map((p, i) => <li key={p.key}><ProductCard product={p} eager={i < 3} /></li>)}</ul>;
}

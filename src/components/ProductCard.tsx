import Link from "next/link";
import { formatMoney, Product } from "@/lib/catalog";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/product/${product.key}`}>
        <img src={`/images/house-of-colors/${product.gallery[0]}.webp`} alt={product.name} />
        <h3>{product.name}</h3>
        <p>{product.subtitle}</p>
        <strong>{formatMoney(product.price)}</strong>
      </Link>
    </article>
  );
}

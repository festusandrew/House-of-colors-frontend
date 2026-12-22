import { notFound } from "next/navigation";
import { formatMoney, products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((product) => ({ key: product.key }));
}

export default async function ProductPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const product = products.find((item) => item.key === key);
  if (!product) notFound();
  return (
    <section className="product-detail">
      <img src={`/images/house-of-colors/${product.gallery[0]}.webp`} alt={product.name} />
      <div>
        <p className="eyebrow">{product.category}</p>
        <h1>{product.name}</h1>
        <p>{product.subtitle}</p>
        <strong>{formatMoney(product.price)}</strong>
        <p>{product.description}</p>
        <div className="size-grid">{product.sizes.map((size) => <button key={size}>{size}</button>)}</div>
        <button className="button">Add to bag</button>
      </div>
    </section>
  );
}

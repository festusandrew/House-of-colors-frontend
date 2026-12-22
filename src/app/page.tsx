import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/catalog";

export default function Home() {
  return (
    <>
      <section className="hero">
        <img src="/images/house-of-colors/campaign.webp" alt="House of Colors campaign" />
        <div>
          <p>New season</p>
          <h1>COLOR, WITH ROOM TO BREATHE</h1>
          <Link className="button" href="/shop">Shop the collection</Link>
        </div>
      </section>
      <section className="section">
        <div className="section-heading"><h2>Latest pieces</h2><Link href="/shop">Shop all</Link></div>
        <div className="product-grid">{products.slice(0, 4).map((product) => <ProductCard key={product.key} product={product} />)}</div>
      </section>
      <section className="editorial">
        <img src="/images/house-of-colors/contrast.webp" alt="In Full Color" />
        <div><p>The edit</p><h2>IN FULL COLOR</h2><Link className="button" href="/collections/in-full-color">Explore</Link></div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/product/BuyBox";
import { ColorRequest } from "@/components/product/ColorRequest";
import { Gallery, type GalleryImage } from "@/components/product/Gallery";
import { ProductCard } from "@/components/product/ProductCard";
import styles from "@/components/product/product.module.css";
import { Accordion } from "@/components/ui/Accordion";
import { Carousel } from "@/components/ui/Carousel";
import { collectionFor, formatMoney, getProduct, imagePath, products, relatedProducts } from "@/lib/catalog";
import { deliveryQuote, storeConfig } from "@/lib/store-config";

export const instant = false;

export function generateStaticParams() {
  return products.map((product) => ({ key: product.key }));
}

export async function generateMetadata({ params }: PageProps<"/product/[key]">): Promise<Metadata> {
  const product = getProduct((await params).key);
  if (!product) return { title: "Not found" };
  return { title: product.name, description: product.description, openGraph: { images: [imagePath(product.gallery[0])] } };
}

export default async function ProductPage({ params }: PageProps<"/product/[key]">) {
  const { key } = await params;
  const product = getProduct(key);
  if (!product) notFound();

  const collection = collectionFor(product);
  const images: GalleryImage[] = product.gallery.map((image) => ({ src: imagePath(image), alt: `${product.name} in ${product.color}` }));
  if (collection) images.push({ src: imagePath(collection.image), alt: `Campaign image for ${collection.name}`, caption: `From ${collection.name}` });
  const lagos = deliveryQuote("standard", "Lagos");
  const nationwide = deliveryQuote("standard", "");
  const badge = product.isNew ? "Just in" : product.isBestSeller ? "Bestseller" : null;

  return (
    <>
      <div className={`container ${styles.detail}`}>
        <Gallery images={images} />
        <div className={styles.info}>
          {badge && <span className={styles.badge}>{badge}</span>}
          <h1>{product.name}</h1>
          <p className={`${styles.subtitle} muted`}>{product.subtitle}</p>
          <p className={styles.price}>{formatMoney(product.price)}</p>
          <div className={styles.colorLine}><span style={{ background: product.colorHex }} />{product.color}<ColorRequest product={product} /></div>
          <BuyBox product={product} />
          <p className={styles.description}>{product.description}</p>
          <ul className={styles.facts}>
            <li>Fit: {product.fit}</li>
            <li>Colour: {product.color}</li>
            {collection && <li>Part of <Link className="text-link" href={`/collections/${collection.slug}`}>{collection.name}</Link></li>}
          </ul>
          <Accordion title="Size & fit">
            <p>This piece has a {product.fit.toLowerCase()} fit and comes in {product.sizes[0]} to {product.sizes.at(-1)}. Between sizes? See the <Link className="text-link" href="/size-guide">size guide</Link>.</p>
          </Accordion>
          <Accordion title="Delivery & returns">
            <p>Standard delivery is {formatMoney(lagos.fee)} within Lagos ({lagos.time}) and {formatMoney(nationwide.fee)} elsewhere in Nigeria ({nationwide.time}).</p>
            <p>Changed your mind? Send unworn pieces back within {storeConfig.returnsWindowDays} days. <Link className="text-link" href="/shipping">Shipping & returns</Link></p>
          </Accordion>
        </div>
      </div>
      <Carousel title="Wear it with">
        {relatedProducts(product).map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}
      </Carousel>
    </>
  );
}

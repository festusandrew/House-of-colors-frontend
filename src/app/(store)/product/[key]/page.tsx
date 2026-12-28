import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/product/BuyBox";
import { ColorRequest } from "@/components/product/ColorRequest";
import { Gallery, type GalleryImage } from "@/components/product/Gallery";
import { ProductCard } from "@/components/product/ProductCard";
import { PriceTag } from "@/components/product/PriceTag";
import styles from "@/components/product/product.module.css";
import { Accordion } from "@/components/ui/Accordion";
import { Carousel } from "@/components/ui/Carousel";
import { formatMoney, imagePath } from "@/lib/catalog";
import { getCollections, getProduct, getSettings, listProducts } from "@/lib/shop";
import { deliveryQuote, HOME_STATE } from "@/lib/store-config";

export const instant = false;

/** The first pages are made ahead of time. The rest are made when someone first visits them. */
export async function generateStaticParams() {
  const { products } = await listProducts({ limit: "50" });
  // Next.js needs at least one address, even while the store is empty. This one shows “not found”.
  return products.length ? products.map(({ key }) => ({ key })) : [{ key: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[key]">): Promise<Metadata> {
  const product = (await getProduct((await params).key))?.product;
  if (!product) return { title: "Not found" };
  return { title: product.name, description: product.description, openGraph: { images: [imagePath(product.gallery[0])] } };
}

export default async function ProductPage({ params }: PageProps<"/product/[key]">) {
  const { key } = await params;
  const found = await getProduct(key);
  if (!found) notFound();
  const { product, related } = found;

  const [collections, settings] = await Promise.all([getCollections(), getSettings()]);
  const collection = collections.find((c) => product.collections.includes(c.name));
  const images: GalleryImage[] = product.gallery.map((image) => ({ src: imagePath(image), alt: `${product.name} in ${product.color}` }));
  if (collection) images.push({ src: imagePath(collection.image), alt: `Campaign image for ${collection.name}`, caption: `From ${collection.name}` });
  const abuja = deliveryQuote(settings.delivery, "standard", HOME_STATE);
  const nationwide = deliveryQuote(settings.delivery, "standard", "");
  const badge = product.salePrice !== null ? "Sale" : product.isNew ? "Just in" : product.isBestSeller ? "Bestseller" : null;

  return (
    <>
      <div className={`container ${styles.detail}`}>
        <Gallery images={images} />
        <div className={styles.info}>
          {badge && <span className={styles.badge}>{badge}</span>}
          <h1>{product.name}</h1>
          <p className={`${styles.subtitle} muted`}>{product.subtitle}</p>
          <p className={styles.price}><PriceTag price={product.price} salePrice={product.salePrice} /></p>
          <div className={styles.colorLine}><span style={{ background: product.colorHex }} />{product.color}<ColorRequest product={product} /></div>
          <BuyBox product={product} />
          <p className={styles.description}>{product.description}</p>
          <ul className={styles.facts}>
            <li>Fit: {product.fit}</li>
            <li>Colour: {product.color}</li>
            {collection && <li>Part of <Link className="text-link" href={`/collections/${collection.slug}`}>{collection.name}</Link></li>}
          </ul>
          <Accordion title="Size & fit">
            <p>This piece has a {product.fit.toLowerCase()} fit and comes in {product.sizes.length > 1 ? `${product.sizes[0]} to ${product.sizes.at(-1)}` : `size ${product.sizes[0]}`}. Between sizes? See the <Link className="text-link" href="/size-guide">size guide</Link>.</p>
          </Accordion>
          <Accordion title="Delivery & returns">
            <p>Standard delivery is {formatMoney(abuja.fee)} within Abuja ({abuja.time}) and {formatMoney(nationwide.fee)} to every other state ({nationwide.time}).</p>
            <p>Changed your mind? Send unworn pieces back within {settings.returnsWindowDays} days. <Link className="text-link" href="/shipping">Shipping & returns</Link></p>
          </Accordion>
        </div>
      </div>
      {related.length > 0 && (
        <Carousel title="Wear it with">
          {related.map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}
        </Carousel>
      )}
    </>
  );
}

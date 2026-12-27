import Image from "next/image";
import Link from "next/link";
import { imagePath, type Product } from "@/lib/catalog";
import { FavouriteButton } from "./FavouriteButton";
import { PriceTag } from "./PriceTag";
import styles from "./product.module.css";

export function ProductCard({ product, sizes = "(max-width: 960px) 50vw, 33vw", eager }: { product: Product; sizes?: string; eager?: boolean }) {
  const soldOut = product.sizes.every((size) => product.soldOutSizes.includes(size));
  const badge = soldOut ? "Sold out" : product.salePrice !== null ? "Sale" : product.isNew ? "Just in" : product.isBestSeller ? "Bestseller" : null;
  return (
    <article className={styles.card}>
      <Link href={`/product/${product.key}`}>
        <span className={styles.cardImage}>
          <Image src={imagePath(product.gallery[0])} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} />
        </span>
        {badge && <span className={styles.badge}>{badge}</span>}
        <h3>{product.name}</h3>
        <p>{product.subtitle}</p>
        <p className={styles.cardColor}><span style={{ background: product.colorHex }} />{product.color}</p>
        <strong><PriceTag price={product.price} salePrice={product.salePrice} /></strong>
      </Link>
      <FavouriteButton product={product} className={styles.cardHeart} />
    </article>
  );
}

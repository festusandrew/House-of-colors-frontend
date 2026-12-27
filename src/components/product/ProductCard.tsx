import Image from "next/image";
import Link from "next/link";
import { formatMoney, imagePath, type Product } from "@/lib/catalog";
import { FavouriteButton } from "./FavouriteButton";
import styles from "./product.module.css";

export function ProductCard({ product, sizes = "(max-width: 960px) 50vw, 33vw", eager, image = imagePath(product.gallery[0]) }: { product: Product; sizes?: string; eager?: boolean; image?: string }) {
  const badge = product.isNew ? "Just in" : product.isBestSeller ? "Bestseller" : null;
  return (
    <article className={styles.card}>
      <Link href={`/product/${product.key}`}>
        <span className={styles.cardImage}>
          <Image src={image} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} />
        </span>
        {badge && <span className={styles.badge}>{badge}</span>}
        <h3>{product.name}</h3>
        <p>{product.subtitle}</p>
        <p className={styles.cardColor}><span style={{ background: product.colorHex }} />{product.color}</p>
        <strong>{formatMoney(product.price)}</strong>
      </Link>
      <FavouriteButton product={product} className={styles.cardHeart} />
    </article>
  );
}

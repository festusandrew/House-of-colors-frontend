import { formatMoney, type Product } from "@/lib/catalog";
import styles from "./product.module.css";

/** The price, with the usual one crossed out beside it in a sale. */
export function PriceTag({ price, salePrice }: Pick<Product, "price" | "salePrice">) {
  if (salePrice === null) return <>{formatMoney(price)}</>;
  return (
    <span className={styles.sale}>
      <span><span className="visually-hidden">Now </span>{formatMoney(salePrice)}</span>
      <s><span className="visually-hidden">Usually </span>{formatMoney(price)}</s>
    </span>
  );
}

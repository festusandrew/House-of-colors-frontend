"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useShop } from "@/components/layout/ShopProvider";
import { PriceTag } from "@/components/product/PriceTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { BagIcon, HeartIcon, LockIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { messageOf } from "@/lib/api";
import { imagePath, priceNow, type Product } from "@/lib/catalog";
import { changeSize, removeFromBag, setQuantity, useBag, useFavourites, useHydrated, useProducts, useQuote, type BagLine } from "@/lib/store";
import { HOME_STATE } from "@/lib/store-config";
import { SummaryCard, Totals } from "./OrderSummary";
import styles from "./commerce.module.css";

/** `suggestions` comes from the server, because it is the same for everyone. */
export function BagView({ suggestions }: { suggestions: ReactNode }) {
  const ready = useHydrated();
  const lines = useBag();
  const { products, error } = useProducts(lines.map((line) => line.key));
  // The place and speed don’t matter here. This is for the subtotal and to find anything that can’t be bought.
  const { quote } = useQuote({ lines, state: HOME_STATE, delivery: "standard" });
  if (!ready || (!products && !error)) return <div className="container page" aria-busy="true"><h1 className="page-title">Bag</h1><div className={`skeleton ${styles.loading}`} /></div>;

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const items = lines.map((line) => ({ line, product: products?.find((p) => p.key === line.key) }));
  const problemOf = (line: BagLine) => quote?.lines.find((l) => l.key === line.key && l.size === line.size && l.quantity === line.quantity)?.problem;
  const blocked = lines.some(problemOf);
  const subtotal = items.reduce((sum, { line, product }) => sum + (product ? priceNow(product) * line.quantity : 0), 0);

  return (
    <>
      {lines.length === 0 ? (
        <div className="container page">
          <h1 className="visually-hidden">Bag</h1>
          <EmptyState icon={<BagIcon size={40} />} title="Your bag is empty" action={<Link className="button" href="/shop">Shop all clothing</Link>}>Pieces you add will wait for you here.</EmptyState>
        </div>
      ) : !products ? (
        <div className="container page">
          <h1 className="visually-hidden">Bag</h1>
          <EmptyState icon={<BagIcon size={40} />} title="Your bag didn’t load" action={<button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>}>{messageOf(error)} Nothing in it has been lost.</EmptyState>
        </div>
      ) : (
        <div className={`container page ${styles.columns}`}>
          <section aria-labelledby="bag-title">
            <h1 id="bag-title" className={styles.title}>Bag <span>({count})</span></h1>
            <ul className={styles.lines}>
              {items.map(({ line, product }) => product
                ? <Line key={`${line.key}-${line.size}`} line={line} product={product} problem={problemOf(line)} />
                : <li key={`${line.key}-${line.size}`} className={styles.gone}><p>A piece in your bag (size {line.size}) is no longer available.</p><button type="button" className={styles.move} onClick={() => removeFromBag(line.key, line.size)}><TrashIcon size={20} />Remove</button></li>)}
            </ul>
          </section>
          <SummaryCard title="Summary">
            <Totals subtotal={subtotal} delivery={null} total={subtotal} />
            {blocked
              ? <><button type="button" className="button large block" disabled>Checkout</button><p role="status" className={styles.problem}>Change or remove the pieces marked in red to check out.</p></>
              : <Link className="button large block" href="/checkout">Checkout</Link>}
            <p className={styles.reassure}><LockIcon size={18} />You’ll see the full total before you pay.</p>
          </SummaryCard>
        </div>
      )}
      {suggestions}
    </>
  );
}

function Line({ line: { key, size, quantity }, product, problem }: { line: BagLine; product: Product; problem?: string | null }) {
  const max = useShop().settings.maxQuantityPerLine;
  const favourites = useFavourites();
  const sizes = product.sizes.includes(size) ? product.sizes : [size, ...product.sizes];
  return (
    <li className={styles.line}>
      <Link href={`/product/${key}`}><Image src={imagePath(product.gallery[0])} alt={product.name} width={180} height={180} /></Link>
      <div>
        <div className={styles.lineHead}><h2><Link href={`/product/${key}`}>{product.name}</Link></h2><strong><PriceTag price={product.price * quantity} salePrice={product.salePrice === null ? null : product.salePrice * quantity} /></strong></div>
        <p className="muted">{product.subtitle}<br />{product.color}</p>
        <label className={styles.inlineSelect}>Size
          <select value={size} onChange={(e) => changeSize(key, size, e.target.value, max)}>{sizes.map((s) => <option key={s} value={s} disabled={s !== size && product.soldOutSizes.includes(s)}>{s}{product.soldOutSizes.includes(s) ? " (sold out)" : ""}</option>)}</select>
        </label>
        {problem && <p role="status" className={styles.problem}>{problem}</p>}
        <div className={styles.lineActions}>
          <div className={styles.stepper} role="group" aria-label={`Quantity of ${product.name}`}>
            {quantity === 1
              ? <button type="button" onClick={() => removeFromBag(key, size)} aria-label={`Remove ${product.name}`}><TrashIcon size={20} /></button>
              : <button type="button" onClick={() => setQuantity(key, size, quantity - 1, max)} aria-label="One fewer"><MinusIcon size={18} /></button>}
            <span aria-live="polite">{quantity}</span>
            <button type="button" onClick={() => setQuantity(key, size, quantity + 1, max)} disabled={quantity >= max} aria-label="One more"><PlusIcon size={18} /></button>
          </div>
          <button type="button" className={styles.move} onClick={() => { favourites.set(product, true); removeFromBag(key, size); }}><HeartIcon size={20} />Move to favourites</button>
          {quantity > 1 && <button type="button" className={styles.move} onClick={() => removeFromBag(key, size)}><TrashIcon size={20} />Remove</button>}
        </div>
      </div>
    </li>
  );
}

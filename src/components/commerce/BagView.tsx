"use client";

import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { Carousel } from "@/components/ui/Carousel";
import { EmptyState } from "@/components/ui/EmptyState";
import { BagIcon, HeartIcon, LockIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { formatMoney, imagePath, products } from "@/lib/catalog";
import { addFavourite, changeSize, removeFromBag, setQuantity, useBag, useHydrated, type BagItem } from "@/lib/store";
import { storeConfig } from "@/lib/store-config";
import { SummaryCard, Totals } from "./OrderSummary";
import styles from "./commerce.module.css";

export function BagView() {
  const { items, count, subtotal } = useBag();
  const ready = useHydrated();
  if (!ready) return <div className="container page"><h1 className="page-title">Bag</h1><div className={`skeleton ${styles.loading}`} /></div>;

  const inBag = new Set(items.map((item) => item.key));
  const suggestions = products.filter((p) => !inBag.has(p.key));

  return (
    <>
      {items.length === 0 ? (
        <div className="container page">
          <h1 className="visually-hidden">Bag</h1>
          <EmptyState icon={<BagIcon size={40} />} title="Your bag is empty" action={<Link className="button" href="/shop">Shop all clothing</Link>}>Pieces you add will wait for you here.</EmptyState>
        </div>
      ) : (
        <div className={`container page ${styles.columns}`}>
          <section aria-labelledby="bag-title">
            <h1 id="bag-title" className={styles.title}>Bag <span>({count})</span></h1>
            <ul className={styles.lines}>{items.map((item) => <Line key={`${item.key}-${item.size}`} item={item} />)}</ul>
          </section>
          <SummaryCard title="Summary">
            <Totals subtotal={subtotal} delivery={null} total={subtotal} />
            <Link className="button large block" href="/checkout">Checkout</Link>
            <p className={styles.reassure}><LockIcon size={18} />Payment is confirmed at the last step.</p>
          </SummaryCard>
        </div>
      )}
      {suggestions.length > 0 && (
        <Carousel title="You might also like">{suggestions.map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}</Carousel>
      )}
    </>
  );
}

function Line({ item }: { item: BagItem }) {
  const { product, key, size, quantity } = item;
  return (
    <li className={styles.line}>
      <Link href={`/product/${key}`}><Image src={imagePath(product.gallery[0])} alt={product.name} width={180} height={180} /></Link>
      <div>
        <div className={styles.lineHead}><h2><Link href={`/product/${key}`}>{product.name}</Link></h2><strong>{formatMoney(product.price * quantity)}</strong></div>
        <p className="muted">{product.subtitle}<br />{product.color}</p>
        <label className={styles.inlineSelect}>Size
          <select value={size} onChange={(e) => changeSize(key, size, e.target.value)}>{product.sizes.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <div className={styles.lineActions}>
          <div className={styles.stepper} role="group" aria-label={`Quantity of ${product.name}`}>
            {quantity === 1
              ? <button type="button" onClick={() => removeFromBag(key, size)} aria-label={`Remove ${product.name}`}><TrashIcon size={20} /></button>
              : <button type="button" onClick={() => setQuantity(key, size, quantity - 1)} aria-label="One fewer"><MinusIcon size={18} /></button>}
            <span aria-live="polite">{quantity}</span>
            <button type="button" onClick={() => setQuantity(key, size, quantity + 1)} disabled={quantity >= storeConfig.maxQuantityPerLine} aria-label="One more"><PlusIcon size={18} /></button>
          </div>
          <button type="button" className={styles.move} onClick={() => { addFavourite(key); removeFromBag(key, size); }}><HeartIcon size={20} />Move to favourites</button>
          {quantity > 1 && <button type="button" className={styles.move} onClick={() => removeFromBag(key, size)}><TrashIcon size={20} />Remove</button>}
        </div>
      </div>
    </li>
  );
}

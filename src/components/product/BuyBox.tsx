"use client";

import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/components/layout/ShopProvider";
import { Drawer } from "@/components/ui/Drawer";
import { RulerIcon } from "@/components/ui/icons";
import type { Product } from "@/lib/catalog";
import { addToBag } from "@/lib/store";
import { FavouriteButton } from "./FavouriteButton";
import { SizeTable } from "./SizeTable";
import styles from "./product.module.css";

export function BuyBox({ product }: { product: Product }) {
  const { settings } = useShop();
  const soldOut = product.sizes.every((option) => product.soldOutSizes.includes(option));
  const [size, setSize] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [guide, setGuide] = useState(false);

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      if (!size) {
        setMissing(true);
        event.currentTarget.querySelector<HTMLInputElement>("input[name=size]:enabled")?.focus();
        return;
      }
      addToBag(product, size, settings.maxQuantityPerLine);
    }}>
      <div className={styles.sizeWrap}>
      <button type="button" className={styles.guideLink} onClick={() => setGuide(true)}><RulerIcon size={22} />Size guide</button>
      <fieldset className={styles.sizes} data-invalid={missing || undefined} aria-describedby={missing ? "size-error" : undefined}>
        <legend>Select size</legend>
        <div>
          {product.sizes.map((option) => (
            <label key={option}>
              <input type="radio" name="size" value={option} checked={size === option} disabled={product.soldOutSizes.includes(option)} onChange={() => { setSize(option); setMissing(false); }} />
              <span>{option}{product.soldOutSizes.includes(option) && <span className="visually-hidden"> sold out</span>}</span>
            </label>
          ))}
        </div>
        {missing && <p id="size-error" role="alert">Choose a size to add this to your bag.</p>}
      </fieldset>
      </div>
      <div className={styles.buyButtons}>
        <button className="button large block" disabled={soldOut}>{soldOut ? "Sold out" : "Add to bag"}</button>
        <FavouriteButton product={product} className="button outline large block" withLabel />
      </div>
      <Drawer open={guide} onClose={() => setGuide(false)} title="Size guide" side="center">
        <p>The {product.name.replace(/^The /, "")} has a <strong>{product.fit.toLowerCase()}</strong> fit. Measurements are for your body, not the garment.</p>
        <SizeTable />
        <p><Link className="text-link" href="/size-guide">How to measure</Link></p>
      </Drawer>
    </form>
  );
}

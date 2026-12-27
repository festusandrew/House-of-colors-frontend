"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { formatMoney, getProduct, imagePath } from "@/lib/catalog";
import { dismissJustAdded, useBag, useJustAdded } from "@/lib/store";
import styles from "./Header.module.css";

/** Confirmation that drops down from the bag icon after adding a piece. */
export function AddedToBag() {
  const added = useJustAdded();
  const { count } = useBag();
  const product = added && getProduct(added.key);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(dismissJustAdded, 7000);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <div role="status" className={styles.addedWrap}>
      {added && product && (
        <div className={styles.added}>
          <div className={styles.addedHead}><CheckIcon size={20} /><strong>Added to bag</strong>
            <button type="button" className="icon-button" onClick={dismissJustAdded} aria-label="Dismiss"><CloseIcon size={20} /></button>
          </div>
          <div className={styles.addedItem}>
            <Image src={imagePath(product.gallery[0])} alt="" width={88} height={88} />
            <p><strong>{product.name}</strong><br />{product.color}, size {added.size}<br />{formatMoney(product.price)}</p>
          </div>
          <div className={styles.addedActions}>
            <Link className="button outline" href="/bag" onClick={dismissJustAdded}>View bag ({count})</Link>
            <Link className="button" href="/checkout" onClick={dismissJustAdded}>Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { HeartIcon } from "@/components/ui/icons";
import { getProduct } from "@/lib/catalog";
import { useFavourites, useHydrated } from "@/lib/store";
import styles from "./commerce.module.css";

export function FavouritesView() {
  const ready = useHydrated();
  const saved = useFavourites().flatMap((key) => getProduct(key) ?? []);
  return (
    <div className="container page">
      <h1 className={styles.title}>Favourites</h1>
      {!ready ? <div className={`skeleton ${styles.loading}`} /> : saved.length ? <ProductGrid products={saved} /> : (
        <EmptyState icon={<HeartIcon size={40} />} title="Nothing saved yet" action={<Link className="button" href="/shop">Browse clothing</Link>}>Tap the heart on any piece to keep it here.</EmptyState>
      )}
    </div>
  );
}

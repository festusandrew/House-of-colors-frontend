"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { HeartIcon } from "@/components/ui/icons";
import { messageOf } from "@/lib/api";
import { useAccount, useFavourites, useHydrated, useProducts } from "@/lib/store";
import styles from "./commerce.module.css";

export function FavouritesView() {
  const ready = useHydrated();
  const { account, loading: checking } = useAccount();
  const { keys, loading } = useFavourites();
  const { products, error } = useProducts(keys);
  const saved = products && keys.flatMap((key) => products.find((p) => p.key === key) ?? []);
  return (
    <div className="container page">
      <h1 className={styles.title}>Favourites</h1>
      {error ? <p role="alert">{messageOf(error)}</p>
        : !ready || checking || loading || !saved ? <div className={`skeleton ${styles.loading}`} />
          : saved.length ? <ProductGrid products={saved} />
            : <EmptyState icon={<HeartIcon size={40} />} title="Nothing saved yet" action={<Link className="button" href="/shop">Browse clothing</Link>}>Tap the heart on any piece to keep it here.</EmptyState>}
      {ready && !checking && !account && keys.length > 0 && <p className={styles.signInHint}><Link className="text-link" href="/account">Sign in</Link> to keep your favourites on every device.</p>}
    </div>
  );
}

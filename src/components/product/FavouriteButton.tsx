"use client";

import { HeartIcon } from "@/components/ui/icons";
import type { Product } from "@/lib/catalog";
import { useFavourites } from "@/lib/store";

export function FavouriteButton({ product, className, withLabel }: { product: Product; className?: string; withLabel?: boolean }) {
  const { keys, set } = useFavourites();
  const saved = keys.includes(product.key);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `Favourite ${product.name}`}
      onClick={() => set(product, !saved)}
    >
      {withLabel && (saved ? "Saved to favourites" : "Favourite")}
      <HeartIcon size={22} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

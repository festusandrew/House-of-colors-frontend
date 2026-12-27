"use client";

import { HeartIcon } from "@/components/ui/icons";
import type { Product } from "@/lib/catalog";
import { toggleFavourite, useFavourites } from "@/lib/store";

export function FavouriteButton({ product, className, withLabel }: { product: Product; className?: string; withLabel?: boolean }) {
  const saved = useFavourites().includes(product.key);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `Favourite ${product.name}`}
      onClick={() => toggleFavourite(product.key)}
    >
      {withLabel && (saved ? "Saved to favourites" : "Favourite")}
      <HeartIcon size={22} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

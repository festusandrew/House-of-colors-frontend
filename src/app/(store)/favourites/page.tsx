import type { Metadata } from "next";
import { FavouritesView } from "@/components/commerce/FavouritesView";

export const metadata: Metadata = { title: "Favourites", robots: { index: false } };

export default function Page() {
  return <FavouritesView />;
}

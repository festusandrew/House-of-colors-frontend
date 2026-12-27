import type { Metadata } from "next";
import { BagView } from "@/components/commerce/BagView";

export const metadata: Metadata = { title: "Bag", robots: { index: false } };

export default function Page() {
  return <BagView />;
}

import type { Metadata } from "next";
import { ProductsView } from "@/components/admin/ProductsView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ProductsView />;
}

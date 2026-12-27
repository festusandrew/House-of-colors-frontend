import type { Metadata } from "next";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const instant = false;
export const metadata: Metadata = { title: "Product" };

export default async function Page({ params }: PageProps<"/admin/products/[key]">) {
  const { key } = await params;
  return <ProductEditor key={key} productKey={key} />;
}

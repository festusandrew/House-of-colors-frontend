import type { Metadata } from "next";
import { CustomerView } from "@/components/admin/CustomerView";

export const instant = false;
export const metadata: Metadata = { title: "Customer" };

export default async function Page({ params }: PageProps<"/admin/customers/[id]">) {
  const { id } = await params;
  return <CustomerView key={id} id={id} />;
}

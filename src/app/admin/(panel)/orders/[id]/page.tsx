import type { Metadata } from "next";
import { OrderView } from "@/components/admin/OrderView";

export const instant = false;
export const metadata: Metadata = { title: "Order" };

export default async function Page({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  return <OrderView key={id} id={id} />;
}

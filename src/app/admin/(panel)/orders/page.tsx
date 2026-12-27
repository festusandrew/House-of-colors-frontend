import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersView } from "@/components/admin/OrdersView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return <Suspense fallback={<h1>Orders</h1>}><OrdersView /></Suspense>;
}

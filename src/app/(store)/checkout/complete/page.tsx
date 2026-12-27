import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentReturnView } from "@/components/commerce/PaymentReturnView";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default function Page() {
  return <Suspense><PaymentReturnView /></Suspense>;
}

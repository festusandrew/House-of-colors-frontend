import type { Metadata } from "next";
import { ConfirmationView } from "@/components/commerce/ConfirmationView";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false } };

export default function Page() {
  return <ConfirmationView />;
}

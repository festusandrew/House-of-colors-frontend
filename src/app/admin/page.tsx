import type { Metadata } from "next";
import { AdminView } from "@/components/commerce/AdminView";

export const metadata: Metadata = { title: "Store admin", robots: { index: false } };

export default function Page() {
  return <AdminView />;
}

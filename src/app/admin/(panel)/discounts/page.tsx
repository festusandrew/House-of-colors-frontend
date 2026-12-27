import type { Metadata } from "next";
import { DiscountsView } from "@/components/admin/DiscountsView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Discounts" };

export default function Page() {
  return <DiscountsView />;
}

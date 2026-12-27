import type { Metadata } from "next";
import { CustomersView } from "@/components/admin/CustomersView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Customers" };

export default function Page() {
  return <CustomersView />;
}

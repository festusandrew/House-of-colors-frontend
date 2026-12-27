import type { Metadata } from "next";
import { CollectionsView } from "@/components/admin/CollectionsView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Collections" };

export default function Page() {
  return <CollectionsView />;
}

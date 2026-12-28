import type { Metadata } from "next";
import { BannersView } from "@/components/admin/BannersView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Banners" };

export default function Page() {
  return <BannersView />;
}

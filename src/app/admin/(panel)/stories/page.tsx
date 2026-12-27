import type { Metadata } from "next";
import { StoriesView } from "@/components/admin/StoriesView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Stories" };

export default function Page() {
  return <StoriesView />;
}

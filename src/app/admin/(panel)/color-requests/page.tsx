import type { Metadata } from "next";
import { ColorRequestsView } from "@/components/admin/ColorRequestsView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Colour requests" };

export default function Page() {
  return <ColorRequestsView />;
}

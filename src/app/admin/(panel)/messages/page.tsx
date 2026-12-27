import type { Metadata } from "next";
import { MessagesView } from "@/components/admin/MessagesView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return <MessagesView />;
}

import type { Metadata } from "next";
import { LeaveNewsletter } from "@/components/account/links";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default function Page() {
  return <LeaveNewsletter />;
}

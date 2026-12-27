import type { Metadata } from "next";
import { ConfirmNewsletter } from "@/components/account/links";

export const metadata: Metadata = { title: "Confirm your subscription", robots: { index: false } };

export default function Page() {
  return <ConfirmNewsletter />;
}

import type { Metadata } from "next";
import { SetStaffPassword } from "@/components/account/links";

export const metadata: Metadata = { title: "Choose your password", robots: { index: false } };

export default function Page() {
  return <SetStaffPassword />;
}

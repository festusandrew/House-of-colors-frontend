import type { Metadata } from "next";
import { SettingsView } from "@/components/admin/SettingsView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;
export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsView />;
}

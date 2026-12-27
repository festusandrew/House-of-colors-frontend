import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Overview | House of Colors admin", template: "%s | House of Colors admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}

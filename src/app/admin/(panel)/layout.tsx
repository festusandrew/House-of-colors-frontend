import { AdminShell } from "@/components/admin/AdminShell";

/** Everything here needs a signed-in member of staff. The backend checks every request as well. */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}

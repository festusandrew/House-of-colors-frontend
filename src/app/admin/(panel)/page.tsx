import { OverviewView } from "@/components/admin/OverviewView";

// The sign-in gate decides whether this page renders, so instant checks don’t apply.
export const instant = false;

export default function Page() {
  return <OverviewView />;
}

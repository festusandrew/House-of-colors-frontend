import type { Metadata } from "next";
import { TrackOrderView } from "@/components/commerce/TrackOrderView";

export const metadata: Metadata = { title: "Track an order" };

export default function Page() {
  return <TrackOrderView />;
}

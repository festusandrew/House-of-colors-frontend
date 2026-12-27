import type { Metadata } from "next";
import { HelpView } from "@/components/content/HelpView";

export const metadata: Metadata = { title: "Help", description: "Answers on orders, delivery, returns and sizing, or send us a message." };

export default function Page() {
  return <HelpView />;
}

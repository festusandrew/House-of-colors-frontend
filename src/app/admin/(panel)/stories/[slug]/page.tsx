import type { Metadata } from "next";
import { StoryEditor } from "@/components/admin/StoryEditor";

export const instant = false;
export const metadata: Metadata = { title: "Story" };

export default async function Page({ params }: PageProps<"/admin/stories/[slug]">) {
  const { slug } = await params;
  return <StoryEditor key={slug} slug={slug} />;
}

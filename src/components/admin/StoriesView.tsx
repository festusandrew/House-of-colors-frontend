"use client";

import Link from "next/link";
import { PlusIcon } from "@/components/ui/icons";
import { useAdminStories, type AdminStory } from "@/lib/admin/data";
import { Card, DataTable, PageHead, Status, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

const columns: Column<AdminStory>[] = [
  { label: "Story", sort: (s) => s.title, cell: (s) => <span className={styles.productCell}><Thumb image={s.image} size={56} /><Link href={`/admin/stories/${s.slug}`}>{s.title}</Link></span> },
  { label: "Status", sort: (s) => String(s.published), cell: (s) => <Status>{s.published ? "Published" : "Draft"}</Status> },
  { label: "Topic", sort: (s) => s.kicker, cell: (s) => s.kicker },
  { label: "Summary", cell: (s) => <span className={styles.wrapCell}>{s.summary}</span> },
];

export function StoriesView() {
  const stories = useAdminStories();
  return (
    <>
      <PageHead title="Stories"><Link className="button small" href="/admin/stories/new"><PlusIcon size={18} />Write a story</Link></PageHead>
      <Card flush title="All stories"><DataTable label="Stories" columns={columns} rows={stories} rowKey={(s) => s.slug} empty={null} /></Card>
    </>
  );
}

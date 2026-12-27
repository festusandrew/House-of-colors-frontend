"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookIcon, DownloadIcon, PlusIcon } from "@/components/ui/icons";
import { downloadUrl, useAdmin, type AdminStory } from "@/lib/admin/data";
import { Await, Card, DataTable, PageHead, Status, Thumb, type Column } from "./ui";
import styles from "./admin.module.css";

const columns: Column<AdminStory>[] = [
  { label: "Story", sort: (s) => s.title, cell: (s) => <span className={styles.productCell}><Thumb image={s.image} size={56} /><Link href={`/admin/stories/${s.slug}`}>{s.title}</Link></span> },
  { label: "Status", sort: (s) => String(s.published), cell: (s) => <Status>{s.published ? "Published" : "Draft"}</Status> },
  { label: "Topic", sort: (s) => s.kicker, cell: (s) => s.kicker },
  { label: "Summary", cell: (s) => <span className={styles.wrapCell}>{s.summary}</span> },
];

export function StoriesView() {
  const stories = useAdmin<AdminStory[]>("/admin/stories");
  return (
    <>
      <PageHead title="Stories">
        <a className="button outline small" href={downloadUrl("/admin/subscribers.csv")}><DownloadIcon size={18} />Newsletter subscribers</a>
        <Link className="button small" href="/admin/stories/new"><PlusIcon size={18} />Write a story</Link>
      </PageHead>
      <Card flush title="All stories">
        <Await from={stories}>{(rows) => <DataTable label="Stories" columns={columns} rows={rows} rowKey={(s) => s.slug} empty={<EmptyState icon={<BookIcon size={36} />} title="No stories yet">Write about a piece, a colour or how to wear it.</EmptyState>} />}</Await>
      </Card>
    </>
  );
}

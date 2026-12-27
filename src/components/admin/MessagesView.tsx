"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { MailIcon } from "@/components/ui/icons";
import { act, address, refresh, useAdmin, useStaff } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { dateTime } from "./OrderView";
import { Await, Card, PageHead, Tabs } from "./ui";
import styles from "./admin.module.css";

type Message = { id: string; name: string; email: string; orderNumber: string; message: string; handledAt: string | null; createdAt: string };

export function MessagesView() {
  const { can } = useStaff();
  const [open, setOpen] = useState("true");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const messages = useAdmin<Message[]>(address("/admin/messages", { open, page, limit: 20 }));
  const pages = messages.page?.pages ?? 1;
  return (
    <>
      <PageHead title="Messages" />
      <Card>
        <div style={{ marginBottom: 20 }}><Tabs label="Message status" value={open} onChange={(next) => { setOpen(next); setPage(1); }} options={[{ value: "true", label: "New" }, { value: "false", label: "Done" }]} /></div>
        <Await from={messages}>{(rows) => rows.length ? (
          <ul className={styles.list}>
            {rows.map((m) => (
              <li key={m.id}>
                <div>
                  <strong>{m.name}</strong>
                  <p>{dateTime(m.createdAt)}{m.orderNumber && <>, about {can("orders") && /^HOC-[A-Z0-9]{8}$/.test(m.orderNumber) ? <Link href={`/admin/orders/${m.orderNumber}`}>{m.orderNumber}</Link> : m.orderNumber}</>}</p>
                  <p className={styles.message}>{m.message}</p>
                </div>
                <div className={styles.rowEnd}>
                  <a className="text-link" href={`mailto:${m.email}`} title={m.email}>Reply by email</a>
                  <button type="button" className="text-link" disabled={busy} aria-label={`${m.handledAt ? "Reopen" : "Mark as done"}: message from ${m.name}`} onClick={async () => {
                    setBusy(true);
                    if (await act(() => api.patch(`/admin/messages/${m.id}`, { handled: !m.handledAt }), m.handledAt ? "Message reopened" : "Message marked as done")) await refresh("/admin/messages");
                    setBusy(false);
                  }}>{m.handledAt ? "Reopen" : "Mark as done"}</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon={<MailIcon size={36} />} title={open === "true" ? "No new messages" : "Nothing marked as done"}>Messages from the store’s help page arrive here.</EmptyState>}</Await>
        {pages > 1 && <div className={styles.formActions} style={{ marginTop: 20 }}><button type="button" className="button outline small" disabled={page === 1} onClick={() => setPage(page - 1)}>Newer</button><button type="button" className="button outline small" disabled={page >= pages} onClick={() => setPage(page + 1)}>Older</button></div>}
      </Card>
    </>
  );
}

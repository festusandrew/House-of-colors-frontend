"use client";

import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Field, SelectField } from "@/components/ui/Field";
import { PlusIcon } from "@/components/ui/icons";
import { act, address, refresh, roles, useAdmin, useStaff, type Role } from "@/lib/admin/data";
import { api } from "@/lib/api";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { dateTime } from "./OrderView";
import { Await, Card, Confirm, DataTable, PageHead, Status, type Column } from "./ui";
import styles from "./admin.module.css";

type Member = { id: string; name: string; email: string; role: Role; status: "Active" | "Invited" | "Disabled"; twoStep: boolean; createdAt: string };
type Activity = { staff: string; action: string; target: string; at: string };

const roleText: Record<Role, string> = {
  owner: "Everything, including staff",
  manager: "Everything except staff",
  editor: "Products, collections, photos and stories",
  support: "Orders, customers, messages and colour requests",
};
const roleName = (role: Role) => role[0].toUpperCase() + role.slice(1);

export function StaffView() {
  const me = useStaff();
  const staff = useAdmin<Member[]>("/admin/staff");
  const [listing, setListing] = useState({ page: 1, sort: "" });
  const activity = useAdmin<Activity[]>(address("/admin/audit", { page: listing.page, limit: 20 }));
  const [editing, setEditing] = useState<Member | "new" | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [resetting, setResetting] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (send: () => Promise<unknown>, done: string, onFields?: (fields: Errors) => void) => {
    setBusy(true);
    const saved = await act(send, done, onFields);
    if (saved) await refresh("/admin/staff", "/admin/audit");
    setBusy(false);
    return saved !== null;
  };

  const columns: Column<Member>[] = [
    { label: "Name", sort: (m) => m.name, cell: (m) => <div className={styles.twoLine}><strong>{m.name}{m.email === me.email && " (you)"}</strong><span>{m.email}</span></div> },
    { label: "Role", sort: (m) => m.role, cell: (m) => <div className={styles.twoLine}>{roleName(m.role)}<span>{roleText[m.role]}</span></div> },
    { label: "Status", sort: (m) => m.status, cell: (m) => <div className={styles.twoLine}><Status>{m.status}</Status>{m.status === "Active" && <span>{m.twoStep ? "Two-step sign-in on" : "Sets up two-step sign-in next time"}</span>}</div> },
    { label: "Actions", cell: (m) => (
      <span className={styles.rowActions}>
        <button type="button" className="text-link" disabled={busy} onClick={() => setEditing(m)} aria-label={`Edit ${m.name}`}>Edit</button>
        {m.status === "Invited" && <button type="button" className="text-link" disabled={busy} onClick={() => save(() => api.post(`/admin/staff/${m.id}/invite`), `Invite sent to ${m.email}`)} aria-label={`Send the invite to ${m.name} again`}>Send invite again</button>}
        {m.email !== me.email && m.twoStep && <button type="button" className="text-link" disabled={busy} onClick={() => setResetting(m)} aria-label={`Reset two-step sign-in for ${m.name}`}>Reset two-step</button>}
        {m.email !== me.email && (m.status === "Disabled"
          ? <button type="button" className="text-link" disabled={busy} onClick={() => save(() => api.patch(`/admin/staff/${m.id}`, { disabled: false }), `${m.name} has access again`)} aria-label={`Give ${m.name} access again`}>Turn on access</button>
          : <button type="button" className="text-link" disabled={busy} onClick={() => setRemoving(m)} aria-label={`Turn off access for ${m.name}`}>Turn off access</button>)}
      </span>
    ) },
  ];
  const log: Column<Activity>[] = [
    { label: "When", cell: (a) => dateTime(a.at) },
    { label: "Who", cell: (a) => a.staff },
    { label: "What", cell: (a) => <span className={styles.wrapCell}>{a.action[0].toUpperCase() + a.action.slice(1)}{a.target && a.target !== a.staff && `: ${a.target}`}</span> },
  ];

  return (
    <>
      <PageHead title="Staff"><button type="button" className="button small" onClick={() => setEditing("new")}><PlusIcon size={18} />Invite someone</button></PageHead>
      <div className={styles.stackCards}>
        <Card flush title="Who has access"><Await from={staff}>{(rows) => <DataTable label="Staff" columns={columns} rows={rows} rowKey={(m) => m.id} empty={null} />}</Await></Card>
        <Card flush title="Activity"><Await from={activity}>{(rows) => <DataTable label="Activity" columns={log} rows={rows} rowKey={(a) => a.at + a.action + a.target} remote={{ info: activity.page, listing, onChange: setListing }} empty={<p className={styles.muted} style={{ padding: "0 24px 24px" }}>Changes staff make will be listed here.</p>} />}</Await></Card>
      </div>
      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Invite someone" : `Edit ${editing?.name}`} footer={<><button type="button" className="button outline" onClick={() => setEditing(null)}>Discard</button><button form="member" className="button" disabled={busy}>{editing === "new" ? "Send invite" : "Save"}</button></>}>
        {editing && <MemberForm member={editing === "new" ? null : editing} onSave={async (values, onFields) => {
          const saved = editing === "new"
            ? await save(() => api.post("/admin/staff", values), `Invite sent to ${values.email}`, onFields)
            : await save(() => api.patch(`/admin/staff/${editing.id}`, { name: values.name, role: values.role }), `${values.name} saved`, onFields);
          if (saved && editing !== "new" && editing.email === me.email) await refresh("/admin/me");
          if (saved) setEditing(null);
        }} />}
      </Drawer>
      <Confirm open={!!resetting} title={`Reset two-step sign-in for ${resetting?.name}?`} action="Reset" onClose={() => setResetting(null)} onConfirm={() => save(() => api.post(`/admin/staff/${resetting!.id}/two-step/reset`), `${resetting!.name} can set up a new phone`)}>
        Do this if they lost their phone and their recovery codes. Speak to them first, because until they set it up again, their password alone is enough to do so. They are signed out now.
      </Confirm>
      <Confirm open={!!removing} title={`Turn off access for ${removing?.name}?`} action="Turn off access" onClose={() => setRemoving(null)} onConfirm={() => save(() => api.patch(`/admin/staff/${removing!.id}`, { disabled: true }), `${removing!.name} no longer has access`)}>
        They are signed out at once and can’t sign in. What they did stays in the activity list, and you can turn access back on later.
      </Confirm>
    </>
  );
}

function MemberForm({ member, onSave }: { member: Member | null; onSave: (values: { name: string; email: string; role: string }, onFields: (fields: Errors) => void) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [role, setRole] = useState<Role>(member?.role ?? "support");
  return (
    <form id="member" className={styles.form} noValidate onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors: found, ok } = readForm(form, { name: "Enter their name.", ...(!member && { email: "Enter their work email." }) });
      setErrors(found);
      if (!ok) return focusFirstError(form, found);
      onSave({ name: values.name, email: values.email, role }, setErrors);
    }}>
      <Field label="Name" name="name" maxLength={120} defaultValue={member?.name} error={errors.name} autoComplete="off" />
      {!member && <Field label="Work email" name="email" type="email" error={errors.email} autoComplete="off" hint="They’ll get a link to choose their own password." />}
      <SelectField label="Role" name="role" value={role} onChange={(e) => setRole(e.target.value as Role)} hint={roleText[role]} error={errors.role}>{roles.map((r) => <option key={r} value={r}>{roleName(r)}</option>)}</SelectField>
    </form>
  );
}

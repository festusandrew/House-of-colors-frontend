"use client";

import { useState } from "react";
import { Field, TextareaField } from "@/components/ui/Field";
import { act, notify, refresh, useAdmin, useStaff, whileEditing, type Settings } from "@/lib/admin/data";
import { api, fieldsOf, isWrongPassword, messageOf } from "@/lib/api";
import { deliveryMethods, type DeliveryMethod } from "@/lib/store-config";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { Await, Card, PageHead } from "./ui";
import styles from "./admin.module.css";

const places = [{ id: "lagos", label: "Lagos" }, { id: "nationwide", label: "Rest of Nigeria" }] as const;

export function SettingsView() {
  const staff = useStaff();
  const store = staff.can("settings");
  const settings = useAdmin<Settings>(store ? "/admin/settings" : null, whileEditing);
  return (
    <>
      <PageHead title="Settings">{settings.data && <button form="settings" className="button small">Save store settings</button>}</PageHead>
      <div className={styles.split}>
        {store && <Await from={settings}>{(now) => <StoreForm key={JSON.stringify(now)} settings={now} />}</Await>}
        <PasswordCard />
      </div>
    </>
  );
}

function StoreForm({ settings }: { settings: Settings }) {
  const [errors, setErrors] = useState<Errors>({});
  return (
    <form id="settings" noValidate className={styles.stackCards} onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const required = Object.fromEntries(deliveryMethods.flatMap((m) => places.flatMap((p) => [[`${m}-${p.id}-fee`, "Enter a fee, or 0 for free."], [`${m}-${p.id}-time`, "Enter how long it takes."]])));
      const { values, errors: found } = readForm(form, { ...required, returnsWindowDays: "Enter a number of days.", lowStockLimit: "Enter a number, or 0 for no warnings.", maxQuantityPerLine: "Enter a number." });
      const number = (name: string) => Math.round(Number(values[name]));
      for (const [name, value] of Object.entries(values)) if ((name.endsWith("-fee") || name === "returnsWindowDays" || name === "lowStockLimit") && value && !(Number(value) >= 0)) found[name] = "Enter zero or more.";
      if (values.maxQuantityPerLine && !(number("maxQuantityPerLine") >= 1)) found.maxQuantityPerLine = "Enter 1 or more.";
      setErrors(found);
      if (Object.keys(found).length) return focusFirstError(form, found);
      const option = (m: DeliveryMethod) => ({ label: settings.delivery[m].label, ...Object.fromEntries(places.map((p) => [p.id, { fee: number(`${m}-${p.id}-fee`), time: values[`${m}-${p.id}-time`] }])) });
      const saved = await act(() => api.patch("/admin/settings", {
        supportEmail: values.email || null, returnsWindowDays: number("returnsWindowDays"), lowStockLimit: number("lowStockLimit"), maxQuantityPerLine: number("maxQuantityPerLine"),
        bankDetails: values.bankDetails || null, delivery: { standard: option("standard"), express: option("express") },
      }), "Settings saved. The store shows them within about a minute.", ({ supportEmail, ...fields }) => setErrors(supportEmail ? { ...fields, email: supportEmail } : fields));
      if (saved) await refresh("/admin/settings", "/admin/products", "/admin/overview");
    }}>
      {deliveryMethods.map((m) => (
        <Card key={m} title={`${settings.delivery[m].label} delivery`}>
          <div className={styles.form}>
            {places.map((p) => (
              <div key={p.id} className="pair">
                <Field label={`${p.label} fee (₦)`} name={`${m}-${p.id}-fee`} type="number" min={0} inputMode="numeric" defaultValue={settings.delivery[m][p.id].fee} error={errors[`${m}-${p.id}-fee`]} />
                <Field label={`${p.label} time`} name={`${m}-${p.id}-time`} maxLength={60} defaultValue={settings.delivery[m][p.id].time} error={errors[`${m}-${p.id}-time`]} autoComplete="off" />
              </div>
            ))}
          </div>
        </Card>
      ))}
      <Card title="Bank transfer">
        <TextareaField label="Account to pay into" name="bankDetails" rows={4} maxLength={500} required={false} defaultValue={settings.bankDetails ?? ""} error={errors.bankDetails} hint="Shown after ordering, on separate lines, while online payment isn’t set up. Include the bank, account name and number." />
      </Card>
      <Card title="Orders and stock">
        <div className={`pair ${styles.form}`}>
          <Field label="Most of one size in an order" name="maxQuantityPerLine" type="number" min={1} max={100} inputMode="numeric" defaultValue={settings.maxQuantityPerLine} error={errors.maxQuantityPerLine} />
          <Field label="Low stock limit" name="lowStockLimit" type="number" min={0} inputMode="numeric" defaultValue={settings.lowStockLimit} error={errors.lowStockLimit} hint="Warns when a size has fewer left than this. A product can have its own limit." />
        </div>
      </Card>
      <Card title="Customer care">
        <div className={`pair ${styles.form}`}>
          <Field label="Days to return" name="returnsWindowDays" type="number" min={0} max={365} inputMode="numeric" defaultValue={settings.returnsWindowDays} error={errors.returnsWindowDays} />
          <Field label="Support email" name="email" type="email" required={false} defaultValue={settings.supportEmail ?? ""} error={errors.email} autoComplete="off" />
        </div>
      </Card>
    </form>
  );
}

function PasswordCard() {
  const staff = useStaff();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  return (
    <Card title="Your password">
      <form className={styles.form} noValidate onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found } = readForm(form, { current: "Enter your current password.", password: "Enter a new password." });
        if (values.password && values.password.length < 12) found.password = "Use at least 12 characters.";
        setErrors(found);
        if (Object.keys(found).length) return focusFirstError(form, found);
        setBusy(true);
        try {
          await api.put("/admin/password", { current: values.current, password: values.password });
          notify("Password changed. Other devices have been signed out.");
          form.reset();
        } catch (error) {
          if (isWrongPassword(error)) setErrors({ current: "That isn’t your current password." });
          else { setErrors(fieldsOf(error)); notify(messageOf(error), true); }
        }
        setBusy(false);
      }}>
        <input type="hidden" autoComplete="username" value={staff.email} readOnly />
        <Field label="Current password" name="current" type="password" autoComplete="current-password" maxLength={128} error={errors.current} />
        <Field label="New password" name="password" type="password" autoComplete="new-password" maxLength={128} error={errors.password} hint="At least 12 characters." />
        <button className="button outline small" disabled={busy}>Change password</button>
        <p className={`${styles.muted} ${styles.small}`}>Signed in as {staff.email} ({staff.role}).</p>
      </form>
    </Card>
  );
}

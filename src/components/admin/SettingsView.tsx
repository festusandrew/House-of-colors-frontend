"use client";

import { useState } from "react";
import { Notice } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { InfoIcon } from "@/components/ui/icons";
import { notify, resetAdminEdits, saveSettings, setSampleData, signInStaff, useSampleData, useSettings, useStaff } from "@/lib/admin/data";
import type { DeliveryMethod } from "@/lib/store-config";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { Card, Confirm, PageHead } from "./ui";
import styles from "./admin.module.css";

const places = [{ id: "lagos", label: "Lagos" }, { id: "nationwide", label: "Rest of Nigeria" }] as const;

export function SettingsView() {
  const settings = useSettings();
  const staff = useStaff();
  const sample = useSampleData();
  const [errors, setErrors] = useState<Errors>({});
  const [profileErrors, setProfileErrors] = useState<Errors>({});
  const [resetting, setResetting] = useState(false);
  const [version, setVersion] = useState(0);
  const methods = Object.keys(settings.delivery) as DeliveryMethod[];

  return (
    <>
      <PageHead title="Settings"><button form="settings" className="button small">Save store settings</button></PageHead>
      <div className={styles.split}>
        <form key={version} id="settings" noValidate className={styles.stackCards} onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const required = Object.fromEntries(methods.flatMap((m) => places.flatMap((p) => [[`${m}-${p.id}-fee`, "Enter a fee, or 0 for free."], [`${m}-${p.id}-time`, "Enter how long it takes."]])));
          const { values, errors: found } = readForm(form, { ...required, returns: "Enter a number of days.", "low-stock": "Enter a number, or 0 for no warnings." });
          for (const [name, value] of Object.entries(values)) if ((name.endsWith("-fee") || name === "returns" || name === "low-stock") && value && !(Number(value) >= 0)) found[name] = "Enter zero or more.";
          setErrors(found);
          if (Object.keys(found).length) return focusFirstError(form, found);
          const option = (m: DeliveryMethod, place: string) => ({ fee: Math.round(Number(values[`${m}-${place}-fee`])), time: values[`${m}-${place}-time`] });
          saveSettings({
            supportEmail: values.email || null,
            lowStockLimit: Math.floor(Number(values["low-stock"])),
            returnsWindowDays: Math.round(Number(values.returns)),
            delivery: {
              standard: { label: settings.delivery.standard.label, lagos: option("standard", "lagos"), nationwide: option("standard", "nationwide") },
              express: { label: settings.delivery.express.label, lagos: option("express", "lagos"), nationwide: option("express", "nationwide") },
            },
          });
          notify("Settings saved");
        }}>
          <Notice icon={<InfoIcon size={20} />}>The store still uses the values in src/lib/store-config.ts. Saving here shows how this page will work once a backend is connected.</Notice>
          {methods.map((m) => (
            <Card key={m} title={`${settings.delivery[m].label} delivery`}>
              <div className={styles.form}>
                {places.map((p) => (
                  <div key={p.id} className="pair">
                    <Field label={`${p.label} fee (₦)`} name={`${m}-${p.id}-fee`} type="number" min={0} inputMode="numeric" defaultValue={settings.delivery[m][p.id].fee} error={errors[`${m}-${p.id}-fee`]} />
                    <Field label={`${p.label} time`} name={`${m}-${p.id}-time`} defaultValue={settings.delivery[m][p.id].time} error={errors[`${m}-${p.id}-time`]} autoComplete="off" />
                  </div>
                ))}
              </div>
            </Card>
          ))}
          <Card title="Stock">
            <Field label="Low stock limit" name="low-stock" type="number" min={0} inputMode="numeric" defaultValue={settings.lowStockLimit} error={errors["low-stock"]} hint="Warns when any size has fewer left than this. You can set a different limit on each product." />
          </Card>
          <Card title="Customer care">
            <div className={`pair ${styles.form}`}>
              <Field label="Days to return" name="returns" type="number" min={0} inputMode="numeric" defaultValue={settings.returnsWindowDays} error={errors.returns} />
              <Field label="Support email" name="email" type="email" required={false} defaultValue={settings.supportEmail ?? ""} error={errors.email} autoComplete="off" />
            </div>
          </Card>
        </form>
        <div className={styles.stackCards}>
          <Card title="Your profile">
            <form className={styles.form} noValidate onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const { values, errors: found, ok } = readForm(form, { name: "Enter your name.", email: "Enter your email." });
              setProfileErrors(found);
              if (!ok) return focusFirstError(form, found);
              signInStaff({ name: values.name, email: values.email });
              notify("Profile saved");
            }}>
              <Field label="Name" name="name" defaultValue={staff?.name} error={profileErrors.name} autoComplete="name" />
              <Field label="Work email" name="email" type="email" defaultValue={staff?.email} error={profileErrors.email} autoComplete="email" />
              <button className="button outline small">Save profile</button>
            </form>
          </Card>
          <Card title="Preview data">
            <div className={styles.form}>
              <div className={styles.checks}><label><input type="checkbox" checked={sample} onChange={(e) => setSampleData(e.target.checked)} />Show sample orders, customers and stock</label></div>
              <p className={`${styles.muted} ${styles.small}`}>Resetting clears your admin edits in this browser. Test orders from the store stay.</p>
              <button type="button" className="button outline small" onClick={() => setResetting(true)}>Reset admin edits</button>
            </div>
          </Card>
        </div>
      </div>
      <Confirm open={resetting} title="Reset admin edits?" action="Reset edits" onConfirm={() => { resetAdminEdits(); setVersion(version + 1); notify("Admin edits cleared"); }} onClose={() => setResetting(false)}>
        This removes the product, collection, story, discount and settings changes made in this browser, plus order notes. It can’t be undone.
      </Confirm>
    </>
  );
}

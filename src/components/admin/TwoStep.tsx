"use client";

import encodeQR from "qr";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { CheckIcon } from "@/components/ui/icons";
import { type AppSetup } from "@/lib/admin/data";
import { ApiError, fieldsOf, messageOf } from "@/lib/api";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import styles from "./admin.module.css";

/** Asks for a code and sends it. The answer decides what comes next, so the form stays busy once it is right. */
export function CodeForm({ action, recovery, onCode, onExpired }: { action: string; /** Offers recovery codes as well. */ recovery?: boolean; onCode: (code: string) => Promise<void>; onExpired?: (message: string) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  return (
    <form className="stack" noValidate onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors: found, ok } = readForm(form, { code: lost ? "Enter a recovery code." : "Enter the 6-digit code." });
      if (ok && !lost && !/^\d{6}$/.test(values.code.replace(/\s/g, ""))) found.code = "The code is 6 digits.";
      setErrors(found);
      setProblem("");
      if (Object.keys(found).length) return focusFirstError(form, found);
      setBusy(true);
      try { await onCode(values.code); } catch (error) {
        if (onExpired && error instanceof ApiError && error.status === 401) return onExpired("That took a while, so sign in again.");
        const fields = fieldsOf(error);
        setErrors(fields.code && lost ? { code: "That recovery code didn’t work, or has been used." } : fields);
        if (!fields.code) setProblem(messageOf(error));
        setBusy(false);
      }
    }}>
      <Field key={lost ? "recovery" : "app"} label={lost ? "Recovery code" : "6-digit code"} name="code" maxLength={20} inputMode={lost ? "text" : "numeric"} autoComplete={lost ? "off" : "one-time-code"} autoCapitalize="characters" error={errors.code} hint={lost ? "One of the codes you saved, such as ABCD-EFGH-JKMN. Each works once." : recovery ? "From your authenticator app, under House of Colors." : undefined} />
      <p role="alert" className={styles.error}>{problem}</p>
      <button className="button large block" disabled={busy}>{action}</button>
      {recovery && <button type="button" className="text-link" onClick={() => { setLost(!lost); setErrors({}); setProblem(""); }}>{lost ? "Use the app instead" : "I don’t have my phone"}</button>}
    </form>
  );
}

function QrCode({ text }: { text: string }) {
  const rows = encodeQR(text, "raw", { ecc: "low", border: 3 });
  const path = rows.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return <svg className={styles.qr} viewBox={`0 0 ${rows.length} ${rows.length}`} role="img" aria-label="QR code for your authenticator app" shapeRendering="crispEdges"><path fill="#fff" d={`M0 0h${rows.length}v${rows.length}H0z`} /><path fill="#111" d={path} /></svg>;
}

/** The steps for adding an authenticator app. Ends with the first code it shows. */
export function AddApp({ setup, onCode, onExpired }: { setup: AppSetup; onCode: (code: string) => Promise<void>; onExpired?: (message: string) => void }) {
  return (
    <div className="stack">
      <ol className={styles.steps}>
        <li>On your phone, install an authenticator app if you don’t have one, such as Google Authenticator or Microsoft Authenticator.</li>
        <li>In the app, add an account and scan this code.<QrCode text={setup.link} />
          <p><a className="text-link" href={setup.link}>On this phone? Open it in the app</a></p>
          <details><summary>Can’t scan it?</summary><p>Type this key into the app instead. Choose “time based” if it asks.</p><code>{setup.secret.match(/.{4}/g)?.join(" ")}</code></details>
        </li>
        <li>Enter the 6-digit code the app shows.</li>
      </ol>
      <CodeForm action="Turn on" onCode={onCode} onExpired={onExpired} />
    </div>
  );
}

/** Shown once. The backend only keeps enough to recognise them. */
export function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void | Promise<void> }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const text = `House of Colors admin recovery codes\nEach works once, if you don’t have your phone.\n\n${codes.join("\n")}\n`;
  const download = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = "house-of-colors-recovery-codes.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <div className="stack">
      <p>If you lose your phone, one of these codes signs you in. Each works once. Keep them somewhere safe that isn’t your phone, because <strong>they won’t be shown again</strong>.</p>
      <ul className={styles.codes}>{codes.map((code) => <li key={code}><code>{code}</code></li>)}</ul>
      <div className={styles.rowActions}>
        <button type="button" className="button outline small" onClick={download}>Download</button>
        <button type="button" className="button outline small" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined)}>{copied ? <><CheckIcon size={18} />Copied</> : "Copy"}</button>
        <span role="status" className="visually-hidden">{copied ? "Copied" : ""}</span>
      </div>
      <div className={styles.checks}><label><input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} />I’ve saved these codes</label></div>
      <button type="button" className="button large block" disabled={!saved || busy} onClick={async () => { setBusy(true); await onDone(); setBusy(false); }}>Continue</button>
    </div>
  );
}

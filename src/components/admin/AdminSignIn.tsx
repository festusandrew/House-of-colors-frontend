"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { signInStaff } from "@/lib/admin/data";
import { api, fieldsOf, messageOf } from "@/lib/api";
import { imagePath } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import admin from "./admin.module.css";
import styles from "./shell.module.css";

export function AdminSignIn() {
  const [forgot, setForgot] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <main className={styles.signIn}>
      <div>
        <Image src="/images/house-of-colors/brand-logo.png" alt="House of Colors" width={440} height={240} loading="eager" />
        <h1>{forgot ? "Reset your password" : "Sign in to the admin"}</h1>
        <form className="stack" noValidate onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const { values, errors: found, ok } = readForm(form, { email: "Enter your work email.", ...(!forgot && { password: "Enter your password." }) });
          setErrors(found);
          setMessage(null);
          if (!ok) return focusFirstError(form, found);
          setBusy(true);
          try {
            if (forgot) {
              await api.post("/admin/password/forgot", { email: values.email });
              setMessage({ text: "If that email belongs to a staff member, a reset link is on its way. It works for one hour." });
            } else await signInStaff({ email: values.email, password: values.password });
          } catch (error) {
            setErrors(fieldsOf(error));
            setMessage({ text: messageOf(error), error: true });
          }
          setBusy(false);
        }}>
          <Field label="Work email" name="email" type="email" autoComplete="username" error={errors.email} />
          {!forgot && <Field label="Password" name="password" type="password" autoComplete="current-password" maxLength={128} error={errors.password} />}
          <p role="status" className={message?.error ? admin.error : admin.good}>{message?.text}</p>
          <button className="button large block" disabled={busy}>{forgot ? "Send reset link" : "Sign in"}</button>
          <button type="button" className="text-link" onClick={() => { setForgot(!forgot); setErrors({}); setMessage(null); }}>{forgot ? "Back to signing in" : "Forgot your password?"}</button>
        </form>
        <p><Link className="text-link" href="/">Back to the store</Link></p>
      </div>
      <div className={styles.signInImage}><Image src={imagePath("contrast")} alt="" fill sizes="50vw" loading="eager" /></div>
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { signInSteps, startApp, type AppSetup } from "@/lib/admin/data";
import { api, fieldsOf, messageOf } from "@/lib/api";
import { imagePath } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { AddApp, CodeForm, RecoveryCodes } from "./TwoStep";
import admin from "./admin.module.css";
import styles from "./shell.module.css";

type Step = { name: "password" } | { name: "code" } | { name: "setup"; setup: AppSetup } | { name: "codes"; codes: string[] };
const titles = { code: "Enter your code", setup: "Set up two-step sign-in", codes: "Save your recovery codes" };

/** Outside the component, so it runs once for each step and never while someone is typing. */
const focusHeading = (heading: HTMLHeadingElement | null) => heading?.focus();

export function AdminSignIn() {
  const [step, setStep] = useState<Step>({ name: "password" });
  const [forgot, setForgot] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const startAgain = (text?: string) => { setStep({ name: "password" }); setMessage(text ? { text, error: true } : null); };
  if (step.name !== "password") return (
    <main className={styles.signIn}>
      <div>
        <Image src="/images/house-of-colors/brand-logo.png" alt="House of Colors" width={440} height={240} loading="eager" />
        {/* Keyed so that each step is announced, and starts fresh. */}
        <h1 key={step.name} tabIndex={-1} ref={focusHeading}>{titles[step.name]}</h1>
        {step.name === "code" && <CodeForm action="Sign in" recovery onCode={signInSteps.code} onExpired={startAgain} />}
        {step.name === "setup" && <><p>From now on, signing in takes your password and a code from your phone. A stolen password won’t be enough to get in.</p><AddApp setup={step.setup} onExpired={startAgain} onCode={async (code) => setStep({ name: "codes", codes: await signInSteps.enable(code) })} /></>}
        {step.name === "codes" ? <RecoveryCodes codes={step.codes} onDone={signInSteps.finish} /> : <p><button type="button" className="text-link" onClick={() => startAgain()}>Back to signing in</button></p>}
      </div>
      <div className={styles.signInImage}><Image src={imagePath("contrast")} alt="" fill sizes="50vw" loading="eager" /></div>
    </main>
  );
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
            } else {
              const next = await signInSteps.password({ email: values.email, password: values.password });
              setStep(next === "code" ? { name: "code" } : { name: "setup", setup: await startApp() });
            }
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

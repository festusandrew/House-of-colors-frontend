"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { api, fieldsOf, messageOf } from "@/lib/api";
import { createAccount, signIn } from "@/lib/store";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import styles from "./commerce.module.css";

const titles = { in: "Welcome back", join: "Join the house", forgot: "Reset your password" };

export function SignIn({ note }: { note?: string }) {
  const [mode, setMode] = useState<keyof typeof titles>("in");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const joining = mode === "join";
  const show = (next: typeof mode) => { setMode(next); setErrors({}); setMessage(null); };

  return (
    <div className={`container page ${styles.signIn}`}>
      <h1 className="display page-title">{titles[mode]}</h1>
      {note && <p className={styles.lead}>{note}</p>}
      <div className={styles.tabs}>
        <button type="button" aria-pressed={!joining} onClick={() => show("in")}>Sign in</button>
        <button type="button" aria-pressed={joining} onClick={() => show("join")}>Create account</button>
      </div>
      <form className="stack" noValidate onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found } = readForm(form, {
          ...(joining && { firstName: "Enter your first name.", lastName: "Enter your last name." }),
          email: "Enter your email address.",
          ...(mode !== "forgot" && { password: "Enter your password." }),
        });
        if (joining && values.password && values.password.length < 8) found.password = "Use at least 8 characters.";
        setErrors(found);
        setMessage(null);
        if (Object.keys(found).length) return focusFirstError(form, found);
        setBusy(true);
        const { firstName, lastName, email, password } = values;
        try {
          if (mode === "forgot") {
            await api.post("/account/password/forgot", { email });
            setMessage({ text: "If there’s an account with that email, a reset link is on its way. It works for one hour." });
          } else await (joining ? createAccount({ firstName, lastName, email, password }) : signIn({ email, password }));
        } catch (error) {
          setErrors(fieldsOf(error));
          setMessage({ text: messageOf(error), error: true });
        }
        setBusy(false);
      }}>
        {joining && (
          <div className="pair">
            <Field label="First name" name="firstName" autoComplete="given-name" maxLength={80} error={errors.firstName} />
            <Field label="Last name" name="lastName" autoComplete="family-name" maxLength={80} error={errors.lastName} />
          </div>
        )}
        {mode === "forgot" && <p>Enter your email and we’ll send you a link to choose a new password.</p>}
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        {mode !== "forgot" && <Field key={mode} label="Password" name="password" type="password" maxLength={128} autoComplete={joining ? "new-password" : "current-password"} error={errors.password} hint={joining ? "At least 8 characters." : undefined} />}
        <p role="status" className={message?.error ? styles.problem : styles.saved}>{message?.text}</p>
        <button className="button large block" disabled={busy}>{{ in: "Sign in", join: "Create account", forgot: "Send reset link" }[mode]}</button>
        {mode === "in" && <button type="button" className="text-link" onClick={() => show("forgot")}>Forgot your password?</button>}
      </form>
    </div>
  );
}

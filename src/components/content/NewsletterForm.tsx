"use client";

import { useState } from "react";
import { api, messageOf } from "@/lib/api";
import { readForm } from "@/lib/validate";
import styles from "./content.module.css";

export function NewsletterForm({ id }: { id: string }) {
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form className={styles.newsletter} noValidate onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const { values, errors, ok } = readForm(form, { email: "Enter your email address." });
      if (!ok) return setMessage({ text: errors.email, error: true });
      setBusy(true);
      try {
        await api.post("/newsletter", { email: values.email });
        setMessage({ text: "Check your email and follow the link to confirm." });
        form.reset();
      } catch (error) {
        setMessage({ text: messageOf(error), error: true });
      }
      setBusy(false);
    }}>
      <label htmlFor={`${id}-email`} className="visually-hidden">Email address</label>
      <div><input id={`${id}-email`} name="email" type="email" autoComplete="email" placeholder="Email address" aria-describedby={`${id}-message`} /><button className="button small" disabled={busy}>Sign up</button></div>
      <p id={`${id}-message`} role="status" data-error={message?.error || undefined}>{message?.text}</p>
    </form>
  );
}

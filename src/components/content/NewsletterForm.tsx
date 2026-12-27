"use client";

import { useState } from "react";
import { sendForm } from "@/lib/api";
import { readForm } from "@/lib/validate";
import styles from "./content.module.css";

const messages = {
  sent: "You’re on the list. Look out for the next drop.",
  failed: "That didn’t go through. Please try again in a moment.",
  "not-connected": "Preview site: sign-ups aren’t connected yet, so your email wasn’t saved.",
};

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
      const result = await sendForm("/newsletter", { email: values.email });
      setBusy(false);
      setMessage({ text: messages[result], error: result === "failed" });
      if (result === "sent") form.reset();
    }}>
      <label htmlFor={`${id}-email`} className="visually-hidden">Email address</label>
      <div><input id={`${id}-email`} name="email" type="email" autoComplete="email" placeholder="Email address" aria-describedby={`${id}-message`} /><button className="button small" disabled={busy}>Sign up</button></div>
      <p id={`${id}-message`} role="status" data-error={message?.error || undefined}>{message?.text}</p>
    </form>
  );
}

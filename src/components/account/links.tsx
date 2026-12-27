"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { SignIn } from "@/components/commerce/SignIn";
import { Field } from "@/components/ui/Field";
import { api, messageOf } from "@/lib/api";
import { refreshAccount, useAccount, useHydrated } from "@/lib/store";
import styles from "@/components/commerce/commerce.module.css";

/**
 * Pages opened from an email. The one-time token comes after a # in the address,
 * which browsers never send to a server, so it stays out of logs.
 */
const onHashChange = (listener: () => void) => { window.addEventListener("hashchange", listener); return () => window.removeEventListener("hashchange", listener); };
const useToken = () => useSyncExternalStore(onHashChange, () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "", () => "");

type Copy = { title: string; intro: string; button: string; done: ReactNode; missing: ReactNode };

/** `field` asks for a new password. Without it, the page only needs a press of the button. */
function LinkAction({ copy, field, send }: { copy: Copy; field?: { minimum: number }; send: (token: string, password: string) => Promise<unknown> }) {
  const ready = useHydrated();
  const token = useToken();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [problem, setProblem] = useState("");
  return (
    <div className={`container page ${styles.signIn}`}>
      <h1 className="display page-title">{copy.title}</h1>
      {!ready ? <div className="skeleton" style={{ height: 120 }} /> : state === "done" ? <div role="status" className="stack">{copy.done}</div> : !token ? <div className="stack">{copy.missing}</div> : (
        <form className="stack" noValidate onSubmit={async (event) => {
          event.preventDefault();
          const password = String(new FormData(event.currentTarget).get("password") ?? "");
          if (field && password.length < field.minimum) return setProblem(`Use at least ${field.minimum} characters.`);
          setState("busy");
          setProblem("");
          try {
            await send(token, password);
            // The link is used up, so take it out of the address and the browser's history.
            window.history.replaceState(null, "", window.location.pathname);
            setState("done");
          } catch (error) {
            setProblem(messageOf(error));
            setState("idle");
          }
        }}>
          <p>{copy.intro}</p>
          {field && <Field label="New password" name="password" type="password" autoComplete="new-password" maxLength={128} hint={`At least ${field.minimum} characters.`} />}
          <p role="alert" className={styles.problem}>{problem}</p>
          <button className="button large" disabled={state === "busy"}>{copy.button}</button>
        </form>
      )}
    </div>
  );
}

const incomplete = <p>This link is incomplete. Open it again from the email, or copy the whole address.</p>;

export const ResetPassword = () => (
  <LinkAction field={{ minimum: 8 }} send={(token, password) => api.post("/account/password/reset", { token, password }).then(refreshAccount)} copy={{
    title: "Choose a new password", intro: "You’ll be signed out everywhere else.", button: "Save password",
    done: <><p>Your password has been changed.</p><Link className="button" href="/account">Sign in</Link></>,
    missing: <>{incomplete}<Link className="button" href="/account">Go to sign in</Link></>,
  }} />
);

export const SetStaffPassword = () => (
  <LinkAction field={{ minimum: 12 }} send={(token, password) => api.post("/admin/password/set", { token, password })} copy={{
    title: "Choose your admin password", intro: "You’ll use it with your work email to sign in to the admin.", button: "Save password",
    done: <><p>Your password is set.</p><Link className="button" href="/admin">Sign in to the admin</Link></>,
    missing: <>{incomplete}<Link className="button" href="/admin">Go to the admin</Link></>,
  }} />
);

export function VerifyEmail() {
  const { account, loading } = useAccount();
  const ready = useHydrated();
  if (!ready || loading) return <div className="container page"><h1 className="page-title">Confirm your email</h1><div className={`skeleton ${styles.loading}`} /></div>;
  // Signing in first stops a stranger from having you confirm an account they made with your address.
  if (!account) return <SignIn note="Sign in to confirm your email address." />;
  return (
    <LinkAction send={(token) => api.post("/account/verify", { token }).then(refreshAccount)} copy={{
      title: "Confirm your email", intro: `Confirm that ${account.email} is your address.`, button: "Confirm email",
      done: <><p>Thank you. Your email is confirmed.</p><Link className="button" href="/account">Go to your account</Link></>,
      missing: account.emailVerified ? <><p>Your email is already confirmed.</p><Link className="button" href="/account">Go to your account</Link></> : <>{incomplete}<Link className="button" href="/account">Send a new link</Link></>,
    }} />
  );
}

export const ConfirmNewsletter = () => (
  <LinkAction send={(token) => api.post("/newsletter/confirm", { token })} copy={{
    title: "Join the newsletter", intro: "Confirm that you’d like product notes, new arrivals and studio stories by email.", button: "Yes, sign me up",
    done: <><p>You’re on the list. Look out for the next drop.</p><Link className="button" href="/shop?new=1">See what’s new</Link></>,
    missing: <>{incomplete}<Link className="button" href="/newsletter">Sign up again</Link></>,
  }} />
);

export const LeaveNewsletter = () => (
  <LinkAction send={(token) => api.post("/newsletter/unsubscribe", { token })} copy={{
    title: "Leave the newsletter", intro: "You’ll stop getting our newsletter. Emails about your orders still arrive.", button: "Unsubscribe",
    done: <p>Done. You won’t get any more newsletters from us.</p>, missing: incomplete,
  }} />
);

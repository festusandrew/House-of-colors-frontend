import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronDownIcon } from "./icons";
import styles from "./ui.module.css";

type Base = { label: string; name: string; error?: string; hint?: string };

function Shell({ label, name, error, hint, optional, children }: Base & { optional?: boolean; children: ReactNode }) {
  return (
    <div className={styles.field} data-invalid={error ? "" : undefined}>
      <label htmlFor={`f-${name}`}>{label}{optional && <span> (optional)</span>}</label>
      {children}
      {error ? <p className={styles.error} id={`e-${name}`}>{error}</p> : hint ? <p className={styles.hint} id={`e-${name}`}>{hint}</p> : null}
    </div>
  );
}

const aria = ({ name, error, hint }: Omit<Base, "label">) => ({
  id: `f-${name}`,
  name,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error || hint ? `e-${name}` : undefined,
});

export function Field({ label, error, hint, name, required = true, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return <Shell {...{ label, error, hint, name }} optional={!required}><input {...rest} {...aria({ name, error, hint })} aria-required={required} /></Shell>;
}

export function TextareaField({ label, error, hint, name, required = true, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Shell {...{ label, error, hint, name }} optional={!required}><textarea rows={5} {...rest} {...aria({ name, error, hint })} aria-required={required} /></Shell>;
}

export function SelectField({ label, error, hint, name, children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Shell {...{ label, error, hint, name }}>
      <span className={styles.select}><select {...rest} {...aria({ name, error, hint })}>{children}</select><ChevronDownIcon size={18} /></span>
    </Shell>
  );
}

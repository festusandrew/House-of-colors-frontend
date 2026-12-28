"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import styles from "./promo.module.css";

/** A discount code that copies itself when pressed. */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(timer);
  }, [copied]);
  // The code stays readable, so nothing is lost if the browser won't copy.
  const copy = () => navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined);
  return (
    <button type="button" className={styles.code} onClick={copy}>
      <span>Code <strong>{code}</strong></span>
      <span role="status">{copied ? <><CheckIcon size={16} />Copied</> : "Copy"}</span>
    </button>
  );
}

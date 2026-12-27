import type { ReactNode } from "react";
import { ChevronDownIcon } from "./icons";
import styles from "./ui.module.css";

export function Accordion({ title, open, children }: { title: ReactNode; open?: boolean; children: ReactNode }) {
  return (
    <details className={styles.accordion} open={open}>
      <summary>{title}<ChevronDownIcon size={20} /></summary>
      <div className={styles.accordionBody}>{children}</div>
    </details>
  );
}

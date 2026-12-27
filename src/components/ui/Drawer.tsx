"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";
import styles from "./ui.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "right" | "left" | "top" | "center";
  hideTitle?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

/** Panel built on the native dialog, which handles focus and the Escape key. */
export function Drawer({ open, onClose, title, side = "right", hideTitle, footer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`${styles.drawer} ${styles[side]}`}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {open && (
        <div className={styles.drawerInner}>
          <div className={styles.drawerHead}>
            {hideTitle ? <span /> : <h2>{title}</h2>}
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><CloseIcon /></button>
          </div>
          <div className={styles.drawerBody}>{children}</div>
          {footer && <div className={styles.drawerFoot}>{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

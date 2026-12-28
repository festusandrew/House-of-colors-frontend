"use client";

import { useEffect, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import type { Banner } from "@/lib/catalog";
import { PromoLink } from "./Promo";
import styles from "./promo.module.css";

/** The strip above every page. Takes turns when there are several, until someone uses the arrows. */
export function PromoBar({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = banners.length;
  const { tone, title, text, code, link, button } = banners[index % count];

  useEffect(() => {
    if (count < 2 || held || stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(timer);
  }, [count, held, stopped]);
  const move = (by: number) => { setStopped(true); setIndex((i) => (i + by + count) % count); };

  return (
    <aside className={styles.bar} data-tone={tone} aria-label="Offers" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      {count > 1 && <button type="button" onClick={() => move(-1)} aria-label="Previous offer"><ChevronLeftIcon size={16} /></button>}
      <p>
        <strong>{title}</strong>
        {text && <span>{text}</span>}
        {code && <span>Use code <b>{code}</b></span>}
        {link && <PromoLink href={link}>{button || "Shop now"}</PromoLink>}
      </p>
      {count > 1 && <button type="button" onClick={() => move(1)} aria-label="Next offer"><ChevronRightIcon size={16} /></button>}
    </aside>
  );
}

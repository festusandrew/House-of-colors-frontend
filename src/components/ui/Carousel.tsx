"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import styles from "./ui.module.css";

/** Horizontal scroller: swipe on touch, arrow buttons with a mouse. */
export function Carousel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    if (start !== edge.start || end !== edge.end) setEdge({ start, end });
  };
  const move = (direction: 1 | -1) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className={styles.carousel} aria-label={title}>
      <div className="container section-heading">
        <h2>{title}</h2>
        <div className={styles.carouselControls}>
          {action}
          <button type="button" className="round-button" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous"><ChevronLeftIcon /></button>
          <button type="button" className="round-button" onClick={() => move(1)} disabled={edge.end} aria-label="Next"><ChevronRightIcon /></button>
        </div>
      </div>
      <ul className={styles.track} ref={track} onScroll={onScroll}>{children}</ul>
    </section>
  );
}

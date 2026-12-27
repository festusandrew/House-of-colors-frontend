"use client";

import styles from "@/components/content/content.module.css";

export default function ErrorPage() {
  return (
    <div className={`container ${styles.notFound}`}>
      <h1 className="display">Something came undone</h1>
      <p>This page didn’t load properly. Your bag is safe.</p>
      <button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}

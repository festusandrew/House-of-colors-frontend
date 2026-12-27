import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/content/content.module.css";

export const metadata: Metadata = { title: "Terms of sale" };

/** Describes the preview store only. Replace with reviewed legal terms before launch. */
export default function TermsPage() {
  return (
    <article className={`container page ${styles.doc}`}>
      <h1 className="display page-title">Terms of sale</h1>
      <p>This store is a preview. Orders placed here are tests: they create no contract, take no payment and will not be delivered. The full terms will be published before the store opens.</p>
      <h2>Prices</h2>
      <p>Prices are shown in Nigerian naira. Delivery is added at checkout.</p>
      <h2>Delivery and returns</h2>
      <p>See <Link className="text-link" href="/shipping">Shipping & returns</Link>.</p>
    </article>
  );
}

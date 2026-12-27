import type { Metadata } from "next";
import styles from "@/components/content/content.module.css";

export const metadata: Metadata = { title: "Privacy" };

/** Describes the preview store only. Replace with reviewed legal terms before launch. */
export default function PrivacyPage() {
  return (
    <article className={`container page ${styles.doc}`}>
      <h1 className="display page-title">Privacy</h1>
      <p>This describes how the preview version of this store works. The full privacy policy will be published before the store opens.</p>
      <h2>What is kept on your device</h2>
      <p>Your bag, favourites, account details and test orders are saved in this browser so they are here when you come back. They are not sent to us.</p>
      <h2>Passwords and payments</h2>
      <p>Passwords typed into the preview are never saved. The preview does not ask for card details and takes no payment.</p>
      <h2>Removing your information</h2>
      <p>Clear this site’s data in your browser settings to delete everything it has saved.</p>
    </article>
  );
}

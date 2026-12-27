import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/content/content.module.css";

export const metadata: Metadata = { title: "Privacy" };

/** Describes what the store does today. DRAFT: have it reviewed and completed before launch. */
export default function PrivacyPage() {
  return (
    <article className={`container page ${styles.doc}`}>
      <h1 className="display page-title">Privacy</h1>
      <p>This is a summary of what the store keeps. The full privacy policy will be published before the store opens.</p>
      <h2>What is kept on your device</h2>
      <p>Your bag, the number and email of your last order and, if you aren’t signed in, your favourites. Clear this site’s data in your browser settings to remove them. A cookie keeps you signed in.</p>
      <h2>What you send us</h2>
      <p>Your name, email, phone number and address when you order, your details and favourites when you have an account, and anything you write in a message or a colour request.</p>
      <h2>Passwords and payments</h2>
      <p>Passwords are stored scrambled, so nobody can read them. Card details are typed on the payment provider’s own page and never reach us.</p>
      <h2>Seeing or removing your information</h2>
      <p><Link className="text-link" href="/help#contact">Send us a message</Link> and we’ll help.</p>
    </article>
  );
}

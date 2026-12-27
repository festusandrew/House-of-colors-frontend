import type { Metadata } from "next";
import Image from "next/image";
import { NewsletterForm } from "@/components/content/NewsletterForm";
import styles from "@/components/content/content.module.css";
import { imagePath } from "@/lib/catalog";

export const metadata: Metadata = { title: "Newsletter", description: "Product notes, new arrivals and studio stories by email." };

export default function NewsletterPage() {
  return (
    <section className={styles.splitHero}>
      <div><h1 className="display">New colours, first</h1><p>Product notes, new arrivals and studio stories by email.</p><NewsletterForm id="newsletter" /></div>
      <div className={styles.splitImage}><Image src={imagePath("contrast")} alt="A cobalt sleeve beside draped orange fabric" fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" /></div>
    </section>
  );
}

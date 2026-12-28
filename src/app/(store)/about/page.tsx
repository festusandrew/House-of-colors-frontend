import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/content/content.module.css";
import { imagePath } from "@/lib/catalog";

export const metadata: Metadata = { title: "About us", description: "A contemporary Nigerian fashion brand inspired by Abuja architecture and afternoon light." };

export default function AboutPage() {
  return (
    <>
      <section className={styles.splitHero}>
        <div><h1 className="display">Color, with room to breathe</h1><p>House of Colors is a contemporary Nigerian fashion brand, based in Abuja and delivering to every state.</p></div>
        <div className={styles.splitImage}><Image src={imagePath("tailoring")} alt="Two people in relaxed tailoring at dusk" fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" fetchPriority="high" /></div>
      </section>
      <article className={styles.article}>
        <h2>Abuja sets the palette</h2>
        <p>We are inspired by Abuja architecture, afternoon light, and clothes made for everyday life. Concrete, terracotta, deep shade and bright cloth all find their way into the work.</p>
        <h2>One colour, considered</h2>
        <p>Each piece begins with a single colour and a clear shape. We keep the details quiet so the colour can do the talking.</p>
        <h2>Made for repeat wear</h2>
        <p>Boxy, relaxed, tailored or fitted, every silhouette is meant to be worn often and mixed freely with the rest of your wardrobe.</p>
        <p><Link className="button" href="/shop">Shop all clothing</Link></p>
      </article>
    </>
  );
}

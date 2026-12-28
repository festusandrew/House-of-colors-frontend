import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/content/NewsletterForm";
import { categoryLinks, companyLinks, helpLinks, highlightLinks } from "@/lib/navigation";
import type { Color } from "@/lib/catalog";
import styles from "./Footer.module.css";

const groups = [
  { title: "Shop", links: [...highlightLinks, ...categoryLinks] },
  { title: "Help", links: helpLinks },
  { title: "House of Colors", links: companyLinks },
];

export function Footer({ colors }: { colors: Color[] }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.stripe} aria-hidden="true">{colors.map((c) => <span key={c.name} style={{ background: c.hex }} />)}</div>
      <div className={`container ${styles.top}`}>
        <div className={styles.signup}>
          <h2>New colours, first</h2>
          <p>Product notes, new arrivals and studio stories by email.</p>
          <NewsletterForm id="footer" />
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            <ul>{group.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className={`container ${styles.bottom}`}>
        <Image src="/images/house-of-colors/brand-logo.png" alt="House of Colors" width={440} height={240} />
        <p>© House of Colors. Made in Abuja, delivered across Nigeria.</p>
        <ul><li><Link href="/terms">Terms of sale</Link></li><li><Link href="/privacy">Privacy</Link></li></ul>
      </div>
    </footer>
  );
}

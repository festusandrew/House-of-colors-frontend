import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { imagePath, type Banner } from "@/lib/catalog";
import { CopyCode } from "./CopyCode";
import styles from "./promo.module.css";

/** Opens pages of the shop here, and other websites in a new tab. */
export function PromoLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  if (href.startsWith("/")) return <Link className={className} href={href}>{children}</Link>;
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

/** One advert. The dashboard uses this for its preview too, so what staff see is what shoppers get. */
export function Promo({ banner: { layout, tone, title, text, button, link, image, imageSize, code }, slim, eager }: { banner: Banner; slim?: boolean; eager?: boolean }) {
  const loading = eager ? "eager" : "lazy";
  if (layout === "picture") {
    if (!image) return null;
    // Shown whole, because artwork often has words near its edges.
    const picture = <Image src={imagePath(image)} alt={[title, text].filter(Boolean).join(". ")} width={imageSize?.width ?? 1800} height={imageSize?.height ?? 1200} sizes="(max-width: 1680px) 100vw, 1600px" loading={loading} />;
    return <div className={styles.picture}>{link ? <PromoLink href={link}>{picture}</PromoLink> : picture}</div>;
  }
  return (
    <div className={styles.promo}>
      <div className={styles.card} data-tone={tone} data-photo={image ? "" : undefined} data-slim={slim || undefined}>
        <div className={styles.words}>
          <h2 className="display">{title}</h2>
          {text && <p>{text}</p>}
          {(code || link) && (
            <div className={styles.actions}>
              {link && <PromoLink className={`button ${tone === "sand" ? "" : "light"}`} href={link}>{button || "Shop now"}</PromoLink>}
              {code && <CopyCode code={code} />}
            </div>
          )}
        </div>
        {image && <div className={styles.photo}><Image src={imagePath(image)} alt="" fill sizes="(max-width: 720px) 100vw, 50vw" loading={loading} /></div>}
      </div>
    </div>
  );
}

export function PromoList({ banners, slim }: { banners: Banner[]; slim?: boolean }) {
  if (!banners.length) return null;
  return (
    <section className={`container ${styles.list}`} aria-label="Offers">
      <ul>{banners.map((banner, i) => <li key={banner.id}><Promo banner={banner} slim={slim} eager={slim && i === 0} /></li>)}</ul>
    </section>
  );
}

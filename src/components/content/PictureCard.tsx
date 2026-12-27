import Image from "next/image";
import Link from "next/link";
import styles from "./content.module.css";

export function PictureCard({ href, image, title, text, meta }: { href: string; image: string; title: string; text: string; meta?: string }) {
  return (
    <Link className={styles.pictureCard} href={href}>
      <span><Image src={image} alt="" fill sizes="(max-width: 720px) 100vw, 50vw" loading="eager" /></span>
      <h2>{title}</h2><p>{text}</p>{meta && <p className={styles.meta}>{meta}</p>}
    </Link>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import styles from "./product.module.css";

export type GalleryImage = { src: string; alt: string; caption?: string };

export function Gallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState(0);
  const image = images[index];
  const step = (by: number) => setIndex((index + by + images.length) % images.length);

  return (
    <div className={styles.gallery}>
      <ul className={styles.thumbs}>
        {images.map((item, i) => (
          <li key={item.src}>
            <button type="button" onClick={() => setIndex(i)} onMouseEnter={() => setIndex(i)} aria-label={`Show image ${i + 1} of ${images.length}`} aria-current={i === index || undefined}>
              <Image src={item.src} alt="" fill sizes="80px" />
            </button>
          </li>
        ))}
      </ul>
      <figure className={styles.stage}>
        <Image key={image.src} src={image.src} alt={image.alt} fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" fetchPriority="high" />
        {image.caption && <figcaption>{image.caption}</figcaption>}
        {images.length > 1 && (
          <div className={styles.stageControls}>
            <button type="button" className="round-button" onClick={() => step(-1)} aria-label="Previous image"><ChevronLeftIcon /></button>
            <button type="button" className="round-button" onClick={() => step(1)} aria-label="Next image"><ChevronRightIcon /></button>
          </div>
        )}
      </figure>
    </div>
  );
}

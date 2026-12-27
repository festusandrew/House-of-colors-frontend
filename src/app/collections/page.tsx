import type { Metadata } from "next";
import { PictureCard } from "@/components/content/PictureCard";
import styles from "@/components/content/content.module.css";
import { collections, imagePath, productsInCollection } from "@/lib/catalog";

export const metadata: Metadata = { title: "Collections", description: "Four House of Colors edits, from saturated cobalt to everyday essentials." };

export default function CollectionsPage() {
  return (
    <div className="container page">
      <h1 className="display page-title">Collections</h1>
      <div className={styles.cards}>
        {collections.map((c) => {
          const count = productsInCollection(c.name).length;
          return <PictureCard key={c.slug} href={`/collections/${c.slug}`} image={imagePath(c.image)} title={c.name} text={c.tagline} meta={`${count} ${count === 1 ? "piece" : "pieces"}`} />;
        })}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { PictureCard } from "@/components/content/PictureCard";
import styles from "@/components/content/content.module.css";
import { imagePath } from "@/lib/catalog";
import { getCollections } from "@/lib/shop";

export const metadata: Metadata = { title: "Collections", description: "House of Colors edits, from saturated cobalt to everyday essentials." };

export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <div className="container page">
      <h1 className="display page-title">Collections</h1>
      <div className={styles.cards}>
        {collections.map((c) => {
          const count = c.products.length;
          return <PictureCard key={c.slug} href={`/collections/${c.slug}`} image={imagePath(c.image)} title={c.name} text={c.tagline} meta={`${count} ${count === 1 ? "piece" : "pieces"}`} />;
        })}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { PictureCard } from "@/components/content/PictureCard";
import styles from "@/components/content/content.module.css";
import { imagePath } from "@/lib/catalog";
import { getStories } from "@/lib/shop";

export const metadata: Metadata = { title: "Stories", description: "Colour, styling and everyday dressing from House of Colors." };

export default async function StoriesPage() {
  const stories = await getStories();
  return (
    <div className="container page">
      <h1 className="display page-title">Stories</h1>
      <div className={styles.cards}>{stories.map((s) => <PictureCard key={s.slug} href={`/stories/${s.slug}`} image={imagePath(s.image)} title={s.title} text={s.summary} meta={s.kicker} />)}</div>
    </div>
  );
}

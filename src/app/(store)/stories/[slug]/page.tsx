import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import styles from "@/components/content/content.module.css";
import { ProductCard } from "@/components/product/ProductCard";
import { Carousel } from "@/components/ui/Carousel";
import { imagePath } from "@/lib/catalog";
import { getProducts, getStories, getStory } from "@/lib/shop";

export const instant = false;

export async function generateStaticParams() {
  const stories = await getStories();
  // Next.js needs at least one address, even when there are no stories. This one shows “not found”.
  return stories.length ? stories.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const story = await getStory((await params).slug);
  return story ? { title: story.title, description: story.summary, openGraph: { images: [imagePath(story.image)] } } : { title: "Not found" };
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const story = await getStory((await params).slug);
  if (!story) notFound();
  const products = await getProducts(story.productKeys);
  return (
    <>
      <article>
        <header className={styles.splitHero}>
          <div><p>{story.kicker}</p><h1 className="display">{story.title}</h1><p>{story.summary}</p></div>
          <div className={styles.splitImage}><Image src={imagePath(story.image)} alt={story.alt} fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" fetchPriority="high" /></div>
        </header>
        <div className={styles.article}>
          {story.sections.map((section, i) => <section key={i}>{section.heading && <h2>{section.heading}</h2>}{section.body.map((text, n) => <p key={n}>{text}</p>)}</section>)}
        </div>
        <div className={styles.articleImage}><Image src={imagePath(story.secondImage)} alt={story.secondAlt} fill sizes="(max-width: 1040px) 100vw, 1040px" /></div>
      </article>
      {products.length > 0 && (
        <Carousel title="In this story">
          {products.map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}
        </Carousel>
      )}
    </>
  );
}

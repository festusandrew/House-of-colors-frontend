import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import styles from "@/components/content/content.module.css";
import { ProductCard } from "@/components/product/ProductCard";
import { Carousel } from "@/components/ui/Carousel";
import { getProduct, imagePath } from "@/lib/catalog";
import { getStory, stories } from "@/lib/stories";

export const instant = false;

export function generateStaticParams() {
  return stories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const story = getStory((await params).slug);
  return story ? { title: story.title, description: story.summary, openGraph: { images: [imagePath(story.image)] } } : { title: "Not found" };
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const story = getStory((await params).slug);
  if (!story) notFound();
  return (
    <>
      <article>
        <header className={styles.splitHero}>
          <div><p>{story.kicker}</p><h1 className="display">{story.title}</h1><p>{story.summary}</p></div>
          <div className={styles.splitImage}><Image src={imagePath(story.image)} alt={story.alt} fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" fetchPriority="high" /></div>
        </header>
        <div className={styles.article}>
          {story.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.body.map((text) => <p key={text}>{text}</p>)}</section>)}
        </div>
        <div className={styles.articleImage}><Image src={imagePath(story.secondImage)} alt={story.secondAlt} fill sizes="(max-width: 1040px) 100vw, 1040px" /></div>
      </article>
      <Carousel title="In this story">
        {story.productKeys.flatMap((key) => getProduct(key) ?? []).map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}
      </Carousel>
    </>
  );
}

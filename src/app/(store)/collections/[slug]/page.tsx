import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/content/content.module.css";
import { ProductGrid } from "@/components/product/ProductGrid";
import { collections, imagePath, productsInCollection } from "@/lib/catalog";

export const instant = false;

export function generateStaticParams() { return collections.map(({ slug }) => ({ slug })); }

const find = (slug: string) => collections.find((c) => c.slug === slug);

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const collection = find((await params).slug);
  return collection ? { title: collection.name, description: collection.tagline } : { title: "Not found" };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const collection = find((await params).slug);
  if (!collection) notFound();
  const others = collections.filter((c) => c.slug !== collection.slug);
  return (
    <>
      <section className={styles.splitHero}>
        <div><p>Collection</p><h1 className="display">{collection.name}</h1><p>{collection.tagline}</p></div>
        <div className={styles.splitImage}><Image src={imagePath(collection.image)} alt="" fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" fetchPriority="high" /></div>
      </section>
      <section className="container page" aria-label="Pieces in this collection">
        <ProductGrid products={productsInCollection(collection.name)} />
        <div className={styles.more}>
          <h2>More collections</h2>
          <ul>{others.map((c) => <li key={c.slug}><Link className="button outline" href={`/collections/${c.slug}`}>{c.name}</Link></li>)}</ul>
        </div>
      </section>
    </>
  );
}

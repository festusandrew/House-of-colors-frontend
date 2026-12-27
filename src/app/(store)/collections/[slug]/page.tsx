import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/content/content.module.css";
import { ProductGrid } from "@/components/product/ProductGrid";
import { imagePath } from "@/lib/catalog";
import { getCollection, getCollections } from "@/lib/shop";

export const instant = false;

export async function generateStaticParams() {
  const collections = await getCollections();
  // Next.js needs at least one address, even when there are no collections. This one shows “not found”.
  return collections.length ? collections.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const collection = (await getCollection((await params).slug))?.collection;
  return collection ? { title: collection.name, description: collection.tagline } : { title: "Not found" };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const found = await getCollection((await params).slug);
  if (!found) notFound();
  const { collection, products, total } = found;
  const others = (await getCollections()).filter((c) => c.slug !== collection.slug);
  return (
    <>
      <section className={styles.splitHero}>
        <div><p>Collection</p><h1 className="display">{collection.name}</h1><p>{collection.tagline}</p></div>
        <div className={styles.splitImage}><Image src={imagePath(collection.image)} alt="" fill sizes="(max-width: 960px) 100vw, 55vw" loading="eager" fetchPriority="high" /></div>
      </section>
      <section className="container page" aria-label="Pieces in this collection">
        <ProductGrid products={products} />
        {total > products.length && <p className={styles.seeAll}><Link className="button" href={`/shop?${new URLSearchParams({ collection: collection.slug })}`}>See all {total} pieces</Link></p>}
        {others.length > 0 && (
          <div className={styles.more}>
            <h2>More collections</h2>
            <ul>{others.map((c) => <li key={c.slug}><Link className="button outline" href={`/collections/${c.slug}`}>{c.name}</Link></li>)}</ul>
          </div>
        )}
      </section>
    </>
  );
}

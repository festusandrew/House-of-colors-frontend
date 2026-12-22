import { notFound } from "next/navigation";
import { collections } from "@/lib/catalog";

export function generateStaticParams() { return collections.map((collection) => ({ slug: collection.slug })); }

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = collections.find((item) => item.slug === slug);
  if (!collection) notFound();
  return (
    <section className="collection-detail">
      <img src={`/images/house-of-colors/${collection.image}.webp`} alt="" />
      <div><p className="eyebrow">Collection</p><h1>{collection.name}</h1><p>{collection.tagline}</p></div>
    </section>
  );
}

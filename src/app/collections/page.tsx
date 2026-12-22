import Link from "next/link";
import { collections } from "@/lib/catalog";

export default function CollectionsPage() {
  return (
    <section className="section">
      <p className="eyebrow">The edits</p><h1>Collections</h1>
      <div className="collection-grid">
        {collections.map((collection) => (
          <Link key={collection.slug} href={`/collections/${collection.slug}`} className="collection-card">
            <img src={`/images/house-of-colors/${collection.image}.webp`} alt="" />
            <h2>{collection.name}</h2><p>{collection.tagline}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

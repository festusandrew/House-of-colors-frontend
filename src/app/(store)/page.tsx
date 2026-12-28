import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { PromoList } from "@/components/promo/Promo";
import { ProductCard } from "@/components/product/ProductCard";
import { Carousel } from "@/components/ui/Carousel";
import { ArrowRightIcon } from "@/components/ui/icons";
import { categories, imagePath } from "@/lib/catalog";
import { getBanners, getColors, getCollections, getStories, listProducts } from "@/lib/shop";
import styles from "./home.module.css";

/** Shown only while their collection is visible in the store. */
const featured = [
  { slug: "in-full-color", image: "cobalt", alt: "A woman in a head-to-toe cobalt look", kicker: "In Full Color", title: "Blue, all the way through" },
  { slug: "occasion-edit", image: "occasion", alt: "A woman in a white dress and headwrap on shaded steps", kicker: "The Occasion Edit", title: "Dressed, never overdone" },
];

/** Each colour with a photo of something that comes in it. */
async function colorTiles() {
  const colors = (await getColors()).slice(0, 8);
  const found = await Promise.all(colors.map((c) => listProducts({ color: c.name, limit: "1" })));
  return colors.flatMap((color, i) => (found[i].products[0] ? [{ ...color, image: found[i].products[0].gallery[0] }] : []));
}

function Hero({ edit }: { edit?: string }) {
  const alt = "Friends in cobalt, burnt orange and ivory House of Colors pieces at golden hour";
  const shared = { alt, sizes: "100vw", loading: "eager" as const, fetchPriority: "high" as const };
  const { props: { srcSet: mobile } } = getImageProps({ ...shared, src: imagePath("campaign-mobile"), width: 1024, height: 1536 });
  const { props: desktop } = getImageProps({ ...shared, src: imagePath("campaign"), width: 1536, height: 864 });
  return (
    <section className={styles.hero}>
      <picture>
        <source media="(max-width: 720px)" srcSet={mobile} sizes="100vw" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is in the shared props */}
        <img {...desktop} />
      </picture>
      <div className={styles.heroText}>
        <p>New season</p>
        <h1 className="display">Color, with room to breathe</h1>
        <div className={styles.actions}>
          <Link className="button light" href="/shop?new=1">Shop new</Link>
          {edit && <Link className="button light" href={`/collections/${edit}`}>See the edit</Link>}
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  const [tiles, { products: latest }, collections, stories, banners] = await Promise.all([colorTiles(), listProducts({ sort: "newest", limit: "12" }), getCollections(), getStories(), getBanners("home")]);
  const edits = featured.filter((tile) => collections.some((c) => c.slug === tile.slug));
  return (
    <>
      <Hero edit={collections[0]?.slug} />
      <PromoList banners={banners} />

      <section id="colours" className={styles.colours} aria-labelledby="colours-title">
        <div className="container section-heading"><h2 id="colours-title">Start with a colour</h2><Link className="text-link" href="/shop">Shop all</Link></div>
        <ul>
          {tiles.map((color) => (
            <li key={color.name} style={{ "--tone": color.hex } as React.CSSProperties}>
              <Link href={`/shop?${new URLSearchParams({ color: color.name })}`}>
                <span className={styles.garment}><Image src={imagePath(color.image)} alt="" fill sizes="(max-width: 960px) 60vw, 34vw" /></span>
                <span className={styles.colourName}>{color.name}<ArrowRightIcon size={20} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Carousel title="The latest" action={<Link className={`text-link ${styles.desktopOnly}`} href="/shop?new=1">Shop new</Link>}>
        {latest.map((p) => <li key={p.key}><ProductCard product={p} sizes="(max-width: 720px) 68vw, 30vw" /></li>)}
      </Carousel>

      {edits.length > 0 && (
        <section className="container section" aria-labelledby="featured-title">
          <h2 id="featured-title" className="visually-hidden">Featured edits</h2>
          <div className={styles.duo}>{edits.map(({ slug, ...tile }) => <Tile key={slug} href={`/collections/${slug}`} {...tile} cta="Shop the edit" />)}</div>
        </section>
      )}

      <Carousel title="Shop by category">
        {categories.map((c) => (
          <li key={c.name}>
            <Link className={styles.category} href={`/shop?${new URLSearchParams({ category: c.name })}`}>
              <Image src={imagePath(c.image)} alt={c.alt} fill sizes="(max-width: 720px) 68vw, 30vw" />
              <span className="button light">{c.name}</span>
            </Link>
          </li>
        ))}
      </Carousel>

      <section className={styles.manifesto}>
        <div className="container">
          <p className="display">Made for repeat wear. Cut for movement. Coloured by Abuja.</p>
          <Link className="button light" href="/about">About the house</Link>
        </div>
        <div className={styles.manifestoImage}><Image src={imagePath("studio")} alt="Profile of a woman in a sculptural orange top" fill sizes="(max-width: 960px) 100vw, 50vw" /></div>
      </section>

      <section className="container section" aria-labelledby="stories-title">
        <div className="section-heading"><h2 id="stories-title">Stories</h2><Link className="text-link" href="/stories">Read all</Link></div>
        <div className={styles.stories}>
          {stories.slice(0, 3).map((story) => (
            <Link key={story.slug} href={`/stories/${story.slug}`}>
              <span><Image src={imagePath(story.image)} alt={story.alt} fill sizes="(max-width: 720px) 100vw, 33vw" /></span>
              <h3>{story.title}</h3>
              <p>{story.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function Tile({ href, image, alt, kicker, title, cta }: { href: string; image: string; alt: string; kicker: string; title: string; cta: string }) {
  return (
    <Link className={styles.tile} href={href}>
      <Image src={imagePath(image)} alt={alt} fill sizes="(max-width: 720px) 100vw, 50vw" />
      <span className={styles.tileText}><span>{kicker}</span><strong>{title}</strong><span className="button light">{cta}</span></span>
    </Link>
  );
}

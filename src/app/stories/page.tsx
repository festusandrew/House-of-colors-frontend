import Link from "next/link";

const stories = [
  ["an-eye-for-color","An Eye for Color","street"],["made-to-mix","Made to Mix","contrast"],["good-on-repeat","Good on Repeat","essentials"],
];

export default function StoriesPage() {
  return <section className="section"><p className="eyebrow">Campaign journal</p><h1>Stories</h1><div className="collection-grid">{stories.map(([slug,title,image])=> <Link className="collection-card" href={`/stories/${slug}`} key={slug}><img src={`/images/house-of-colors/${image}.webp`} alt="" /><h2>{title}</h2></Link>)}</div></section>;
}

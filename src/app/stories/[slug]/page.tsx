export const instant = false;

export function generateStaticParams() {
  return [
    { slug: "an-eye-for-color" },
    { slug: "made-to-mix" },
    { slug: "good-on-repeat" },
  ];
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title = slug.split("-").map((word) => word[0]?.toUpperCase()+word.slice(1)).join(" ");
  return <article className="prose"><p className="eyebrow">Campaign journal</p><h1>{title}</h1><p>House of Colors stories explore the people, places, and colors shaping contemporary Nigerian wardrobes.</p></article>;
}

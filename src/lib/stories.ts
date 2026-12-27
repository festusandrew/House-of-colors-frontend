export type Story = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  image: string;
  alt: string;
  secondImage: string;
  secondAlt: string;
  sections: { heading: string; body: string[] }[];
  productKeys: string[];
};

export const stories: Story[] = [
  {
    slug: "an-eye-for-color",
    title: "An Eye for Color",
    kicker: "Inspiration",
    summary: "Burnt orange, raw concrete and late sun: how the city sets our palette.",
    image: "street",
    alt: "A man in a burnt orange overshirt in front of concrete terraces",
    secondImage: "studio",
    secondAlt: "A sculptural orange top against a terracotta wall",
    sections: [
      { heading: "Start with the light", body: ["Afternoon light in Lagos does half the work. It warms concrete, deepens blue and turns orange into something close to fire. Our palette starts there, with colours chosen for how they look outdoors at four o’clock.", "Burnt orange came first. It holds its own against grey architecture and sits easily beside white, sand and denim."] },
      { heading: "Let one colour lead", body: ["A strong colour needs space around it. Wear the Utility Overshirt open over a plain white tee, keep the trousers pale, and leave the rest alone."] },
    ],
    productKeys: ["utility", "tee", "linen"],
  },
  {
    slug: "made-to-mix",
    title: "Made to Mix",
    kicker: "Styling",
    summary: "Cobalt with orange, olive with ivory. Four pairings worth trying.",
    image: "contrast",
    alt: "A cobalt sleeve beside draped orange fabric",
    secondImage: "cobalt",
    secondAlt: "A cobalt look against a deep blue wall",
    sections: [
      { heading: "Opposites work", body: ["Cobalt and burnt orange sit across from each other on the colour wheel, which is why each looks brighter beside the other. Use one as the outfit and the other as the accent."] },
      { heading: "Quiet pairs", body: ["Olive and ivory is the gentler version of the same idea. So is ink navy with sand: enough contrast to look considered, soft enough for every day."] },
      { heading: "Break up the set", body: ["The Cobalt Set is cut as a pair, but the shirt works over ivory trousers and the trousers work with a navy tee. Two pieces, several outfits."] },
    ],
    productKeys: ["column", "utility", "pleat"],
  },
  {
    slug: "good-on-repeat",
    title: "Good on Repeat",
    kicker: "Everyday",
    summary: "The case for a small wardrobe you actually wear.",
    image: "essentials",
    alt: "Two people in olive and ivory clothing against a pink wall",
    secondImage: "tailoring",
    secondAlt: "Relaxed tailoring in sand and olive at dusk",
    sections: [
      { heading: "Fewer, better", body: ["Some clothes come out for occasions. Others come out on Monday, again on Wednesday, and somehow end up in every photo. We design for the second kind."] },
      { heading: "Three to begin with", body: ["A heavyweight tee, a relaxed trouser and a linen shirt will cover most weeks. Each works with the other two, so getting dressed takes a minute."] },
    ],
    productKeys: ["tee", "pleat", "linen"],
  },
];

export const getStory = (slug: string) => stories.find((story) => story.slug === slug);

export type Product = {
  key: string;
  name: string;
  subtitle: string;
  category: "Shirts" | "Trousers" | "Dresses" | "Matching Sets";
  price: number;
  color: string;
  colorHex: string;
  fit: "Boxy" | "Relaxed" | "Tailored" | "Fitted";
  sizes: string[];
  collections: string[];
  description: string;
  gallery: string[];
  isNew?: boolean;
  isBestSeller?: boolean;
};

export const products: Product[] = [
  { key: "utility", name: "The Utility Overshirt", subtitle: "Heavyweight Cotton Layer", category: "Shirts", price: 44000, color: "Burnt Orange", colorHex: "#CC4E18", fit: "Boxy", sizes: ["XS","S","M","L","XL"], collections: ["Street Staples"], description: "A structured cotton overshirt with an easy everyday silhouette.", gallery: ["utility"], isBestSeller: true },
  { key: "column", name: "The Cobalt Set", subtitle: "Coordinated Shirt & Trouser", category: "Matching Sets", price: 78000, color: "Cobalt", colorHex: "#1142B8", fit: "Relaxed", sizes: ["XS","S","M","L","XL"], collections: ["In Full Color"], description: "An expressive cobalt coordination cut for easy movement.", gallery: ["column"], isNew: true },
  { key: "midi", name: "The Ivory Midi Dress", subtitle: "Cotton Poplin Sundress", category: "Dresses", price: 62500, color: "Ivory", colorHex: "#EFECE3", fit: "Fitted", sizes: ["XS","S","M","L","XL"], collections: ["The Occasion Edit"], description: "A clean cotton poplin midi with considered tailoring.", gallery: ["midi"], isBestSeller: true },
  { key: "pleat", name: "The Relaxed Trouser", subtitle: "Double-Pleat Straight Leg", category: "Trousers", price: 42000, color: "Olive", colorHex: "#555E3A", fit: "Relaxed", sizes: ["XS","S","M","L","XL"], collections: ["Everyday Essentials"], description: "A relaxed double-pleat trouser for repeat wear.", gallery: ["pleat"] },
  { key: "tee", name: "The Studio Tee", subtitle: "Heavyweight Boxy Crew", category: "Shirts", price: 24000, color: "Ink Navy", colorHex: "#1D2940", fit: "Boxy", sizes: ["XS","S","M","L","XL"], collections: ["Everyday Essentials"], description: "A substantial everyday tee with a boxy studio cut.", gallery: ["tee"], isBestSeller: true },
  { key: "linen", name: "The Linen Camp Shirt", subtitle: "Relaxed Open-Collar Shirt", category: "Shirts", price: 38000, color: "Sand", colorHex: "#CBB99B", fit: "Relaxed", sizes: ["XS","S","M","L","XL"], collections: ["Everyday Essentials"], description: "A breathable linen camp shirt in soft sand.", gallery: ["linen"], isNew: true },
];

export const collections = [
  { slug: "in-full-color", name: "In Full Color", tagline: "Saturated cobalt and burnt orange, cut in easy architectural shapes.", image: "contrast" },
  { slug: "everyday-essentials", name: "Everyday Essentials", tagline: "Relaxed trousers, heavyweight tees, and breathable linen.", image: "essentials" },
  { slug: "occasion-edit", name: "The Occasion Edit", tagline: "Distinctive dresses and coordinated tailoring.", image: "occasion" },
  { slug: "street-staples", name: "Street Staples", tagline: "Easy layers and sharp volume for the city.", image: "street" },
];

export type Collection = (typeof collections)[number];

export const categories = [
  { name: "Shirts", image: "street", alt: "A burnt orange overshirt worn open over a white tee" },
  { name: "Trousers", image: "essentials", alt: "Relaxed olive and ivory trousers against a pink wall" },
  { name: "Dresses", image: "dress", alt: "A pale yellow midi dress in a courtyard" },
  { name: "Matching Sets", image: "cobalt", alt: "A head-to-toe cobalt look against a blue wall" },
] as const;

export const fits = ["Boxy", "Relaxed", "Tailored", "Fitted"] as const;
export const sizes = ["XS", "S", "M", "L", "XL"] as const;

/** One entry per colour in the catalogue, in catalogue order. */
export const palette = products
  .filter((product, index) => products.findIndex((p) => p.color === product.color) === index)
  .map(({ color, colorHex, key }) => ({ name: color, hex: colorHex, productKey: key }));

export const imagePath = (name: string) => `/images/house-of-colors/${name}.webp`;

export const getProduct = (key: string) => products.find((product) => product.key === key);

export const productsInCollection = (name: string) =>
  products.filter((product) => product.collections.includes(name));

export const collectionFor = (product: Product) =>
  collections.find((collection) => product.collections.includes(collection.name));

/** Same collection first, then same category, then everything else. */
export function relatedProducts(product: Product, limit = 5) {
  const score = (other: Product) =>
    (other.collections.some((name) => product.collections.includes(name)) ? 2 : 0) +
    (other.category === product.category ? 1 : 0);
  return products
    .filter((other) => other.key !== product.key)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

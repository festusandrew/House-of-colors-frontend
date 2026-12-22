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

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

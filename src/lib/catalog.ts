export type Product = {
  key: string;
  name: string;
  subtitle: string;
  category: string;
  fit: string;
  price: number;
  /** The price in a sale, or null when there isn't one. */
  salePrice: number | null;
  color: string;
  colorHex: string;
  description: string;
  sizes: string[];
  soldOutSizes: string[];
  collections: string[];
  gallery: string[];
  isNew: boolean;
  isBestSeller: boolean;
};

export type Collection = { slug: string; name: string; tagline: string; image: string; products: string[] };
export type Color = { name: string; hex: string };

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

/** An advert staff add in the admin. "bar" is the strip above every page. */
export type Banner = {
  id: string;
  placement: "bar" | "home" | "shop";
  /** Words beside an optional photo, or a finished picture shown whole. */
  layout: "words" | "picture";
  tone: "ink" | "vermilion" | "cobalt" | "sand";
  title: string;
  text: string;
  button: string;
  link: string;
  image: string | null;
  imageSize: { width: number; height: number } | null;
  /** The discount code it shows off, if any. */
  code: string | null;
};

/** The clothing types and their photos. The backend accepts the same names. */
export const categories = [
  { name: "Shirts", image: "street", alt: "A burnt orange overshirt worn open over a white tee" },
  { name: "Trousers", image: "essentials", alt: "Relaxed olive and ivory trousers against a pink wall" },
  { name: "Dresses", image: "dress", alt: "A pale yellow midi dress in a courtyard" },
  { name: "Matching Sets", image: "cobalt", alt: "A head-to-toe cobalt look against a blue wall" },
] as const;

export const fits = ["Boxy", "Relaxed", "Tailored", "Fitted"] as const;
export const sizes = ["XS", "S", "M", "L", "XL"] as const;

/** A photo is either the name of one in public/images or the full address of an uploaded one. */
export const imagePath = (image: string) => (/^https?:/.test(image) ? image : `/images/house-of-colors/${image}.webp`);

export const priceNow = (product: Pick<Product, "price" | "salePrice">) => product.salePrice ?? product.price;

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

/** Accepts a moment, or a whole day like 2027-01-31, which stays the same day in every time zone. */
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso.length === 10 ? `${iso}T12:00` : iso));

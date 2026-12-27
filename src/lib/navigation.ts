import { categories, fits, type Collection, type Color } from "./catalog";

const shop = (key: string, value: string) => `/shop?${new URLSearchParams({ [key]: value })}`;

export const categoryLinks = categories.map((c) => ({ label: c.name, href: shop("category", c.name) }));
export const colorLinks = (colors: Color[]) => colors.map((c) => ({ label: c.name, href: shop("color", c.name), hex: c.hex }));
export const fitLinks = fits.map((fit) => ({ label: fit, href: shop("fit", fit) }));
export const collectionLinks = (collections: Collection[]) => collections.map((c) => ({ label: c.name, href: `/collections/${c.slug}`, image: c.image }));
export const highlightLinks = [
  { label: "New arrivals", href: "/shop?new=1" },
  { label: "Bestsellers", href: "/shop?best=1" },
  { label: "All clothing", href: "/shop" },
];
export const helpLinks = [
  { label: "Help centre", href: "/help" },
  { label: "Track an order", href: "/track-order" },
  { label: "Shipping & returns", href: "/shipping" },
  { label: "Size guide", href: "/size-guide" },
];
export const companyLinks = [
  { label: "About us", href: "/about" },
  { label: "Stories", href: "/stories" },
  { label: "Collections", href: "/collections" },
  { label: "Newsletter", href: "/newsletter" },
];

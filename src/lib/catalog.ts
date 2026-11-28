// Storefront types + pure helpers. All content (products, collections, hero, editorial) comes from the DB: see ./catalog-queries.ts.

export type Collection = {
  slug: string;
  title: string;
  blurb: string;
  image: string;
  alt: string;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  price: number;
  image: string;
  alt: string;
};

export type ContentBlock = {
  eyebrow: string;
  title: string;
  body: string | null;
  cta: { label: string; href: string };
  image: string;
  alt: string;
};

export type ProductImage = { url: string; alt: string };

export type ProductDetail = Product & {
  sku: string;
  description: string;
  details: string[];
  stock: number;
  /** All images, cover first. `image`/`alt` on Product mirror images[0]. */
  images: ProductImage[];
};

export type StockState = "in-stock" | "low-stock" | "out-of-stock";

export const LOW_STOCK_THRESHOLD = 5;

export const stockState = (stock: number): StockState =>
  stock <= 0 ? "out-of-stock" : stock <= LOW_STOCK_THRESHOLD ? "low-stock" : "in-stock";

/** Re-size an Unsplash URL built by `img` (for large detail imagery). */
export const resizeImage = (url: string, w: number) => {
  const u = new URL(url);
  u.searchParams.set("w", String(w));
  return u.toString();
};

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

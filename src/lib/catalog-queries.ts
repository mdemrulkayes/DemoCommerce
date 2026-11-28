import { asc, desc, eq, ilike, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { collections, contentBlocks, productCollections, products } from "@/db/schema";
import type { Collection, ContentBlock, Product, ProductDetail } from "./catalog";

// All readers are cached for a short window so DB edits show up quickly.
// After a mutation call revalidateTag("products" | "collections" | "content" | `product-<slug>`).

// Newest first; id is a stable tiebreak.
const newestFirst = [desc(products.createdAt), asc(products.id)];

type Row = Awaited<ReturnType<typeof loadRows>>[number];

const loadRows = () =>
  db.query.products.findMany({
    with: {
      category: true,
      stock: true,
      images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] },
    },
    orderBy: newestFirst,
  });

function toProduct(row: Row): Product {
  const cover = row.images[0];
  return {
    slug: row.slug,
    name: row.name,
    category: row.category.name,
    price: row.priceCents / 100,
    image: cover?.url ?? "",
    alt: cover?.alt ?? row.name,
  };
}

function toDetail(row: Row): ProductDetail {
  return {
    ...toProduct(row),
    sku: row.sku,
    description: row.description,
    details: row.details,
    stock: row.stock?.quantity ?? 0,
    images: row.images.map((i) => ({ url: i.url, alt: i.alt })),
  };
}

function toCollection(c: typeof collections.$inferSelect): Collection {
  return { slug: c.slug, title: c.title, blurb: c.blurb, image: c.imageUrl, alt: c.imageAlt };
}

// ---------------------------------------------------------------- products

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return (await loadRows()).map(toProduct);
}

export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const rows = await db.select({ slug: products.slug }).from(products).orderBy(...newestFirst);
  return rows.map((r) => r.slug);
}

export async function getProduct(slug: string): Promise<ProductDetail | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product-${slug}`);
  const row = await db.query.products.findFirst({
    where: (p, { eq }) => eq(p.slug, slug),
    with: {
      category: true,
      stock: true,
      images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] },
    },
  });
  return row ? toDetail(row) : undefined;
}

/** Same-category products first, then the rest; each group newest first. */
export async function getRelated(slug: string, limit = 4): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const all = await getProducts();
  const current = all.find((p) => p.slug === slug);
  const others = all.filter((p) => p.slug !== slug);
  const same = others.filter((p) => p.category === current?.category);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, limit);
}

/** Products whose name contains `query` (case-insensitive), newest first. */
export async function searchProducts(query: string): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  const escaped = q.replace(/[\\%_]/g, "\\$&");
  const rows = await db.query.products.findMany({
    where: ilike(products.name, `%${escaped}%`),
    with: { category: true, stock: true, images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] } },
    orderBy: newestFirst,
  });
  return rows.map(toProduct);
}

// ------------------------------------------------------------- collections

/** `featured` collections drive the header nav and the home grid. */
export async function getFeaturedCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const rows = await db
    .select()
    .from(collections)
    .where(eq(collections.featured, true))
    .orderBy(asc(collections.sortOrder));
  return rows.map(toCollection);
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const rows = await db.select().from(collections).orderBy(asc(collections.sortOrder));
  return rows.map(toCollection);
}

export async function getCollectionSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const rows = await db.select({ slug: collections.slug }).from(collections);
  return rows.map((r) => r.slug);
}

/** A collection plus its products (newest first), or undefined when the slug is unknown. */
export async function getCollection(
  slug: string,
): Promise<{ collection: Collection; products: Product[] } | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections", "products", `collection-${slug}`);
  const [c] = await db.select().from(collections).where(eq(collections.slug, slug)).limit(1);
  if (!c) return undefined;

  const links = await db
    .select({ productId: productCollections.productId })
    .from(productCollections)
    .where(eq(productCollections.collectionId, c.id));
  const ids = links.map((l) => l.productId);
  if (ids.length === 0) return { collection: toCollection(c), products: [] };

  const rows = await db.query.products.findMany({
    where: inArray(products.id, ids),
    with: {
      category: true,
      stock: true,
      images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] },
    },
    orderBy: newestFirst,
  });
  return { collection: toCollection(c), products: rows.map(toProduct) };
}

// ----------------------------------------------------------------- content

export async function getContentBlock(key: "hero" | "editorial"): Promise<ContentBlock | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content");
  const [b] = await db.select().from(contentBlocks).where(eq(contentBlocks.key, key)).limit(1);
  if (!b) return undefined;
  return {
    eyebrow: b.eyebrow,
    title: b.title,
    body: b.body,
    cta: { label: b.ctaLabel, href: b.ctaHref },
    image: b.imageUrl,
    alt: b.imageAlt,
  };
}

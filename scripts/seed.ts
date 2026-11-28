// Idempotent seed. Run: npm run db:seed
// Ordered sequential upserts, safe to re-run.
import { sql } from "drizzle-orm";
import { db, pool } from "../src/db";
import {
  categories,
  collections,
  contentBlocks,
  productCollections,
  productImages,
  products,
  stock,
} from "../src/db/schema";
import {
  SEED_ANCHOR,
  seedCategories,
  seedCollectionProducts,
  seedCollections,
  seedContentBlocks,
  seedProducts,
} from "../src/db/seed-data";

async function main() {
  await db
    .insert(categories)
    .values([...seedCategories])
    .onConflictDoUpdate({ target: categories.slug, set: { name: sql`excluded.name` } });

  const cats = await db.select({ id: categories.id, slug: categories.slug }).from(categories);
  const catId = new Map(cats.map((c) => [c.slug, c.id]));

  for (const [i, p] of seedProducts.entries()) {
    const categoryId = catId.get(p.categorySlug);
    if (!categoryId) throw new Error(`Unknown category: ${p.categorySlug}`);

    const values = {
      slug: p.slug,
      sku: p.sku,
      name: p.name,
      description: p.description,
      details: p.details,
      priceCents: Math.round(p.priceUsd * 100),
      categoryId,
      createdAt: new Date(SEED_ANCHOR - i * 60_000),
    };

    const [row] = await db
      .insert(products)
      .values(values)
      .onConflictDoUpdate({
        target: products.slug,
        set: { ...values, updatedAt: new Date() },
      })
      .returning({ id: products.id });

    for (const [order, image] of p.images.entries()) {
      await db
        .insert(productImages)
        .values({ productId: row.id, sortOrder: order, url: image.url, alt: image.alt })
        .onConflictDoUpdate({
          target: [productImages.productId, productImages.sortOrder],
          set: { url: image.url, alt: image.alt },
        });
    }
    // Drop images beyond what the seed defines (keeps re-runs authoritative).
    await db
      .delete(productImages)
      .where(
        sql`${productImages.productId} = ${row.id} and ${productImages.sortOrder} >= ${p.images.length}`,
      );

    await db
      .insert(stock)
      .values({ productId: row.id, quantity: p.stock })
      .onConflictDoUpdate({
        target: stock.productId,
        set: { quantity: p.stock, updatedAt: new Date() },
      });
  }

  // Collections + membership
  await db
    .insert(collections)
    .values(seedCollections.map((c) => ({ ...c })))
    .onConflictDoUpdate({
      target: collections.slug,
      set: {
        title: sql`excluded.title`,
        blurb: sql`excluded.blurb`,
        imageUrl: sql`excluded.image_url`,
        imageAlt: sql`excluded.image_alt`,
        featured: sql`excluded.featured`,
        sortOrder: sql`excluded.sort_order`,
      },
    });

  const colRows = await db.select({ id: collections.id, slug: collections.slug }).from(collections);
  const prodRows = await db.select({ id: products.id, slug: products.slug }).from(products);
  const colId = new Map(colRows.map((c) => [c.slug, c.id]));
  const prodId = new Map(prodRows.map((p) => [p.slug, p.id]));
  const links = Object.entries(seedCollectionProducts).flatMap(([cSlug, pSlugs]) =>
    pSlugs.map((pSlug) => {
      const collectionId = colId.get(cSlug);
      const productId = prodId.get(pSlug);
      if (!collectionId || !productId) throw new Error(`Bad link ${cSlug} -> ${pSlug}`);
      return { collectionId, productId };
    }),
  );
  await db.insert(productCollections).values(links).onConflictDoNothing();

  // Page content blocks (hero, editorial)
  await db
    .insert(contentBlocks)
    .values(seedContentBlocks.map((b) => ({ ...b })))
    .onConflictDoUpdate({
      target: contentBlocks.key,
      set: {
        eyebrow: sql`excluded.eyebrow`,
        title: sql`excluded.title`,
        body: sql`excluded.body`,
        ctaLabel: sql`excluded.cta_label`,
        ctaHref: sql`excluded.cta_href`,
        imageUrl: sql`excluded.image_url`,
        imageAlt: sql`excluded.image_alt`,
        updatedAt: new Date(),
      },
    });

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(products);
  console.log(
    `Seeded ${seedCategories.length} categories, ${seedProducts.length} products (table total: ${count}).`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

-- Sample data batch 2. Mirrors src/db/seed-data.ts (idempotent: ON CONFLICT DO NOTHING).
INSERT INTO "categories" ("slug", "name") VALUES
  ('tops', 'Tops'),
  ('suits', 'Suits'),
  ('eyewear', 'Eyewear'),
  ('jewellery', 'Jewellery'),
  ('loungewear', 'Loungewear')
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "products" ("slug", "sku", "name", "description", "details", "price_cents", "category_id", "created_at")
SELECT v.slug, v.sku, v.name, v.description, v.details, v.price_cents, c.id, v.created_at
FROM (VALUES
  ('essential-cotton-tee', 'MS-TP-7009', 'Essential cotton tee', 'A clean crew-neck tee in heavyweight cotton jersey with a soft hand and a straight, easy fit.', ARRAY['Heavyweight cotton jersey', 'Crew neck', 'Straight fit', 'Machine washable']::text[], 12000, 'tops', '2026-01-01T11:52:00.000Z'::timestamptz),
  ('graphic-cotton-tee', 'MS-TP-7010', 'Graphic cotton tee', 'A stone cotton tee with a bold printed graphic on the chest, cut for a relaxed everyday fit.', ARRAY['Organic cotton', 'Screen-printed graphic', 'Relaxed fit', 'Machine washable']::text[], 14000, 'tops', '2026-01-01T11:51:00.000Z'::timestamptz),
  ('satin-bomber-jacket', 'MS-OW-2011', 'Satin bomber jacket', 'A lightweight bomber in a terracotta satin shell with ribbed trims and a clean zip front.', ARRAY['Satin shell', 'Ribbed collar and cuffs', 'Zip front', 'Sleeve pocket']::text[], 98000, 'outerwear', '2026-01-01T11:50:00.000Z'::timestamptz),
  ('windowpane-three-piece-suit', 'MS-SU-8012', 'Windowpane three-piece suit', 'A three-piece suit in blue wool with a windowpane check, finished with a matching waistcoat.', ARRAY['Wool blend', 'Jacket, waistcoat and trouser', 'Half-canvassed', 'Made in Italy']::text[], 340000, 'suits', '2026-01-01T11:49:00.000Z'::timestamptz),
  ('classic-wayfarer-sunglasses', 'MS-EY-9013', 'Classic acetate sunglasses', 'Polarised sunglasses in a glossy black acetate frame with a timeless wayfarer shape.', ARRAY['Acetate frame', 'Polarised lenses', 'UV400 protection', 'Includes case']::text[], 34000, 'eyewear', '2026-01-01T11:48:00.000Z'::timestamptz),
  ('halo-diamond-ring', 'MS-JW-1014', 'Halo diamond ring', 'A round diamond in a pavé halo, set in white and rose gold with a split shoulder.', ARRAY['18k white and rose gold', 'Round brilliant diamond', 'Pavé halo', 'Comes in a gift box']::text[], 480000, 'jewellery', '2026-01-01T11:47:00.000Z'::timestamptz),
  ('pearl-drop-necklace', 'MS-JW-1015', 'Pearl drop necklace', 'A fine gold chain holding a single freshwater pearl, worn long or layered.', ARRAY['Gold-plated sterling silver', 'Freshwater pearl', '45 cm chain', 'Lobster clasp']::text[], 56000, 'jewellery', '2026-01-01T11:46:00.000Z'::timestamptz),
  ('fleece-lounge-set', 'MS-LW-1116', 'Fleece lounge set', 'A cropped hoodie and drawstring jogger in brushed-back cotton fleece, sold as a set.', ARRAY['Brushed cotton fleece', 'Cropped hoodie', 'Drawstring jogger', 'Machine washable']::text[], 41000, 'loungewear', '2026-01-01T11:45:00.000Z'::timestamptz)
) AS v(slug, sku, name, description, details, price_cents, category_slug, created_at)
JOIN "categories" c ON c.slug = v.category_slug
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "product_images" ("product_id", "url", "alt", "sort_order")
SELECT p.id, v.url, v.alt, v.sort_order
FROM (VALUES
  ('essential-cotton-tee', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800', 'White cotton t-shirt', 0),
  ('graphic-cotton-tee', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800', 'Cream t-shirt with blue graphic print', 0),
  ('satin-bomber-jacket', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800', 'Terracotta bomber jacket on a hanger', 0),
  ('windowpane-three-piece-suit', 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800', 'Blue checked three-piece suit', 0),
  ('classic-wayfarer-sunglasses', 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=800', 'Black wayfarer sunglasses', 0),
  ('halo-diamond-ring', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800', 'Diamond halo ring', 0),
  ('pearl-drop-necklace', 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&q=80&w=800', 'Pearl pendant on a gold chain', 0),
  ('fleece-lounge-set', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800', 'Yellow hoodie and jogger set', 0)
) AS v(slug, url, alt, sort_order)
JOIN "products" p ON p.slug = v.slug
ON CONFLICT ("product_id", "sort_order") DO NOTHING;
--> statement-breakpoint
INSERT INTO "stock" ("product_id", "quantity")
SELECT p.id, v.quantity
FROM (VALUES
  ('essential-cotton-tee', 40),
  ('graphic-cotton-tee', 14),
  ('satin-bomber-jacket', 2),
  ('windowpane-three-piece-suit', 5),
  ('classic-wayfarer-sunglasses', 25),
  ('halo-diamond-ring', 1),
  ('pearl-drop-necklace', 0),
  ('fleece-lounge-set', 9)
) AS v(slug, quantity)
JOIN "products" p ON p.slug = v.slug
ON CONFLICT ("product_id") DO NOTHING;

-- Collections, product membership and page content blocks. Mirrors src/db/seed-data.ts.
INSERT INTO "collections" ("slug", "title", "blurb", "image_url", "image_alt", "featured", "sort_order") VALUES
  ('women', 'Women', 'Tailoring, knitwear and evening', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1000', 'Woman in a structured outfit', true, 0),
  ('men', 'Men', 'Considered essentials', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1000', 'Man in a dark suit', true, 1),
  ('accessories', 'Accessories', 'Bags, belts and small leather goods', 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=1000', 'Woven top-handle handbag', true, 2),
  ('winter-edit', 'Winter Edit', 'Quiet luxury, made to last', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1000', 'Model in a tailored winter coat', false, 3)
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "product_collections" ("collection_id", "product_id")
SELECT c.id, p.id
FROM (VALUES
  ('women', 'structured-tote'),
  ('women', 'wool-coat'),
  ('women', 'floral-bag'),
  ('women', 'crossbody-bag'),
  ('women', 'knit-sweater'),
  ('women', 'essential-cotton-tee'),
  ('women', 'halo-diamond-ring'),
  ('women', 'pearl-drop-necklace'),
  ('women', 'fleece-lounge-set'),
  ('men', 'leather-sneaker'),
  ('men', 'chronograph-watch'),
  ('men', 'tailored-trouser'),
  ('men', 'essential-cotton-tee'),
  ('men', 'graphic-cotton-tee'),
  ('men', 'satin-bomber-jacket'),
  ('men', 'windowpane-three-piece-suit'),
  ('men', 'classic-wayfarer-sunglasses'),
  ('accessories', 'structured-tote'),
  ('accessories', 'floral-bag'),
  ('accessories', 'crossbody-bag'),
  ('accessories', 'chronograph-watch'),
  ('accessories', 'classic-wayfarer-sunglasses'),
  ('accessories', 'halo-diamond-ring'),
  ('accessories', 'pearl-drop-necklace'),
  ('winter-edit', 'wool-coat'),
  ('winter-edit', 'knit-sweater'),
  ('winter-edit', 'satin-bomber-jacket'),
  ('winter-edit', 'windowpane-three-piece-suit'),
  ('winter-edit', 'structured-tote')
) AS v(collection_slug, product_slug)
JOIN "collections" c ON c.slug = v.collection_slug
JOIN "products" p ON p.slug = v.product_slug
ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "content_blocks" ("key", "eyebrow", "title", "body", "cta_label", "cta_href", "image_url", "image_alt") VALUES
  ('hero', 'Winter Edit', 'Quiet luxury, made to last', NULL, 'Shop the edit', '/winter-edit', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=2000', 'Model in a tailored winter coat'),
  ('editorial', 'The Atelier', 'Craft you can feel', 'Every piece is cut from considered materials and finished by hand, built to be worn for years rather than seasons.', 'Our story', '/about', 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&q=80&w=1400', 'Close view of fabric and tailoring details')
ON CONFLICT ("key") DO NOTHING;

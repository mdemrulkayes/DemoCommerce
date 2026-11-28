// Source data for `npm run db:seed`. Order matters: item #1 gets the newest created_at.

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=${w}`;

export const seedCategories = [
  { slug: "bags", name: "Bags" },
  { slug: "outerwear", name: "Outerwear" },
  { slug: "shoes", name: "Shoes" },
  { slug: "watches", name: "Watches" },
  { slug: "knitwear", name: "Knitwear" },
  { slug: "trousers", name: "Trousers" },
  { slug: "tops", name: "Tops" },
  { slug: "suits", name: "Suits" },
  { slug: "eyewear", name: "Eyewear" },
  { slug: "jewellery", name: "Jewellery" },
  { slug: "loungewear", name: "Loungewear" },
] as const;

/** created_at of product #i = SEED_ANCHOR - i minutes (item #0 is newest). */
export const SEED_ANCHOR = Date.UTC(2026, 0, 1, 12, 0, 0);

export type SeedProduct = {
  slug: string;
  sku: string;
  name: string;
  categorySlug: (typeof seedCategories)[number]["slug"];
  /** Whole USD in the mock data; stored as cents. */
  priceUsd: number;
  description: string;
  details: string[];
  stock: number;
  /** First image = cover (sort_order 0). */
  images: { url: string; alt: string }[];
};

export const seedProducts: SeedProduct[] = [
  {
    slug: "structured-tote",
    sku: "MS-BG-1001",
    name: "Structured leather tote",
    categorySlug: "bags",
    priceUsd: 1850,
    description:
      "A structured tote cut from smooth full-grain leather, with a roomy interior sized for daily carry.",
    details: ["Full-grain leather", "Cotton-twill lining", "Interior zip pocket", "Made in Italy"],
    stock: 12,
    images: [{ url: img("photo-1584917865442-de89df76afd3"), alt: "Leather tote bag" }],
  },
  {
    slug: "wool-coat",
    sku: "MS-OW-2002",
    name: "Double-breasted wool coat",
    categorySlug: "outerwear",
    priceUsd: 2400,
    description:
      "A double-breasted coat in dense virgin wool with a clean, tailored line and a relaxed shoulder.",
    details: ["100% virgin wool", "Fully lined", "Horn-effect buttons", "Dry clean only"],
    stock: 3,
    images: [{ url: img("photo-1539109136881-3be0616acf4b"), alt: "Wool coat" }],
  },
  {
    slug: "leather-sneaker",
    sku: "MS-SH-3003",
    name: "Low-top leather sneaker",
    categorySlug: "shoes",
    priceUsd: 690,
    description:
      "A low-top sneaker on a cushioned rubber sole, finished with a soft leather lining.",
    details: ["Leather upper", "Rubber sole", "Leather lining", "True to size"],
    stock: 0,
    images: [{ url: img("photo-1560769629-975ec94e6a86"), alt: "Leather sneakers" }],
  },
  {
    slug: "floral-bag",
    sku: "MS-BG-1004",
    name: "Floral top-handle bag",
    categorySlug: "bags",
    priceUsd: 1420,
    description:
      "A top-handle bag with a floral print, a polished clasp and a detachable shoulder strap.",
    details: ["Coated canvas", "Polished metal hardware", "Detachable strap", "Made in Italy"],
    stock: 1,
    images: [{ url: img("photo-1591561954557-26941169b49e"), alt: "Floral top-handle bag" }],
  },
  {
    slug: "crossbody-bag",
    sku: "MS-BG-1005",
    name: "Mini crossbody bag",
    categorySlug: "bags",
    priceUsd: 1290,
    description:
      "A mini crossbody in smooth leather with a chain strap, sized for the essentials.",
    details: ["Smooth leather", "Chain strap", "Magnetic flap closure", "Fits a phone and cards"],
    stock: 8,
    images: [{ url: img("photo-1566150905458-1bf1fc113f0d"), alt: "Crossbody bag" }],
  },
  {
    slug: "chronograph-watch",
    sku: "MS-WT-4006",
    name: "Minimal leather-strap watch",
    categorySlug: "watches",
    priceUsd: 3100,
    description:
      "A minimal wristwatch with a clean white dial, slim case and soft leather strap.",
    details: [
      "Stainless steel case",
      "Sapphire-effect crystal",
      "Leather strap",
      "Water resistant to 30m",
    ],
    stock: 4,
    images: [{ url: img("photo-1524592094714-0f0654e20314"), alt: "Minimal wrist watch" }],
  },
  {
    slug: "knit-sweater",
    sku: "MS-KN-5007",
    name: "Fine-gauge knit sweater",
    categorySlug: "knitwear",
    priceUsd: 780,
    description:
      "A fine-gauge knit in a soft cotton blend with a relaxed drape and open-weave finish.",
    details: ["Cotton blend", "Open-weave knit", "Relaxed fit", "Hand wash cold"],
    stock: 20,
    images: [{ url: img("photo-1434389677669-e08b4cac3105"), alt: "Knit sweater" }],
  },
  {
    slug: "tailored-trouser",
    sku: "MS-TR-6008",
    name: "Slim cotton chino",
    categorySlug: "trousers",
    priceUsd: 590,
    description: "A slim chino in washed cotton twill with a tapered leg and clean finish.",
    details: ["Cotton twill", "Slim, tapered fit", "Zip fly", "Machine washable"],
    stock: 15,
    images: [{ url: img("photo-1473966968600-fa801b869a1a"), alt: "Chino trousers" }],
  },

  // --- Batch 2 (added via migration 0001_add_sample_products) ---
  {
    slug: "essential-cotton-tee",
    sku: "MS-TP-7009",
    name: "Essential cotton tee",
    categorySlug: "tops",
    priceUsd: 120,
    description: "A clean crew-neck tee in heavyweight cotton jersey with a soft hand and a straight, easy fit.",
    details: ["Heavyweight cotton jersey", "Crew neck", "Straight fit", "Machine washable"],
    stock: 40,
    images: [{ url: img("photo-1521572163474-6864f9cf17ab"), alt: "White cotton t-shirt" }],
  },
  {
    slug: "graphic-cotton-tee",
    sku: "MS-TP-7010",
    name: "Graphic cotton tee",
    categorySlug: "tops",
    priceUsd: 140,
    description: "A stone cotton tee with a bold printed graphic on the chest, cut for a relaxed everyday fit.",
    details: ["Organic cotton", "Screen-printed graphic", "Relaxed fit", "Machine washable"],
    stock: 14,
    images: [{ url: img("photo-1576566588028-4147f3842f27"), alt: "Cream t-shirt with blue graphic print" }],
  },
  {
    slug: "satin-bomber-jacket",
    sku: "MS-OW-2011",
    name: "Satin bomber jacket",
    categorySlug: "outerwear",
    priceUsd: 980,
    description: "A lightweight bomber in a terracotta satin shell with ribbed trims and a clean zip front.",
    details: ["Satin shell", "Ribbed collar and cuffs", "Zip front", "Sleeve pocket"],
    stock: 2,
    images: [{ url: img("photo-1591047139829-d91aecb6caea"), alt: "Terracotta bomber jacket on a hanger" }],
  },
  {
    slug: "windowpane-three-piece-suit",
    sku: "MS-SU-8012",
    name: "Windowpane three-piece suit",
    categorySlug: "suits",
    priceUsd: 3400,
    description: "A three-piece suit in blue wool with a windowpane check, finished with a matching waistcoat.",
    details: ["Wool blend", "Jacket, waistcoat and trouser", "Half-canvassed", "Made in Italy"],
    stock: 5,
    images: [{ url: img("photo-1594938298603-c8148c4dae35"), alt: "Blue checked three-piece suit" }],
  },
  {
    slug: "classic-wayfarer-sunglasses",
    sku: "MS-EY-9013",
    name: "Classic acetate sunglasses",
    categorySlug: "eyewear",
    priceUsd: 340,
    description: "Polarised sunglasses in a glossy black acetate frame with a timeless wayfarer shape.",
    details: ["Acetate frame", "Polarised lenses", "UV400 protection", "Includes case"],
    stock: 25,
    images: [{ url: img("photo-1572635196237-14b3f281503f"), alt: "Black wayfarer sunglasses" }],
  },
  {
    slug: "halo-diamond-ring",
    sku: "MS-JW-1014",
    name: "Halo diamond ring",
    categorySlug: "jewellery",
    priceUsd: 4800,
    description: "A round diamond in a pavé halo, set in white and rose gold with a split shoulder.",
    details: ["18k white and rose gold", "Round brilliant diamond", "Pavé halo", "Comes in a gift box"],
    stock: 1,
    images: [{ url: img("photo-1605100804763-247f67b3557e"), alt: "Diamond halo ring" }],
  },
  {
    slug: "pearl-drop-necklace",
    sku: "MS-JW-1015",
    name: "Pearl drop necklace",
    categorySlug: "jewellery",
    priceUsd: 560,
    description: "A fine gold chain holding a single freshwater pearl, worn long or layered.",
    details: ["Gold-plated sterling silver", "Freshwater pearl", "45 cm chain", "Lobster clasp"],
    stock: 0,
    images: [{ url: img("photo-1611085583191-a3b181a88401"), alt: "Pearl pendant on a gold chain" }],
  },
  {
    slug: "fleece-lounge-set",
    sku: "MS-LW-1116",
    name: "Fleece lounge set",
    categorySlug: "loungewear",
    priceUsd: 410,
    description: "A cropped hoodie and drawstring jogger in brushed-back cotton fleece, sold as a set.",
    details: ["Brushed cotton fleece", "Cropped hoodie", "Drawstring jogger", "Machine washable"],
    stock: 9,
    images: [{ url: img("photo-1515886657613-9f3515b0c78f"), alt: "Yellow hoodie and jogger set" }],
  },
];

// ---------------------------------------------------------------------------
// Collections (nav / home / listing pages) and which products belong to them.
// Added in migration 0003_add_collections_data.
// ---------------------------------------------------------------------------

export const seedCollections = [
  {
    slug: "women",
    title: "Women",
    blurb: "Tailoring, knitwear and evening",
    imageUrl: img("photo-1483985988355-763728e1935b", 1000),
    imageAlt: "Woman in a structured outfit",
    featured: true,
    sortOrder: 0,
  },
  {
    slug: "men",
    title: "Men",
    blurb: "Considered essentials",
    imageUrl: img("photo-1507679799987-c73779587ccf", 1000),
    imageAlt: "Man in a dark suit",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "accessories",
    title: "Accessories",
    blurb: "Bags, belts and small leather goods",
    imageUrl: img("photo-1590874103328-eac38a683ce7", 1000),
    imageAlt: "Woven top-handle handbag",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "winter-edit",
    title: "Winter Edit",
    blurb: "Quiet luxury, made to last",
    imageUrl: img("photo-1490481651871-ab68de25d43d", 1000),
    imageAlt: "Model in a tailored winter coat",
    featured: false,
    sortOrder: 3,
  },
] as const;

/** collection slug -> product slugs. A product may appear in several. */
export const seedCollectionProducts: Record<
  (typeof seedCollections)[number]["slug"],
  string[]
> = {
  women: [
    "structured-tote",
    "wool-coat",
    "floral-bag",
    "crossbody-bag",
    "knit-sweater",
    "essential-cotton-tee",
    "halo-diamond-ring",
    "pearl-drop-necklace",
    "fleece-lounge-set",
  ],
  men: [
    "leather-sneaker",
    "chronograph-watch",
    "tailored-trouser",
    "essential-cotton-tee",
    "graphic-cotton-tee",
    "satin-bomber-jacket",
    "windowpane-three-piece-suit",
    "classic-wayfarer-sunglasses",
  ],
  accessories: [
    "structured-tote",
    "floral-bag",
    "crossbody-bag",
    "chronograph-watch",
    "classic-wayfarer-sunglasses",
    "halo-diamond-ring",
    "pearl-drop-necklace",
  ],
  "winter-edit": [
    "wool-coat",
    "knit-sweater",
    "satin-bomber-jacket",
    "windowpane-three-piece-suit",
    "structured-tote",
  ],
};

export const seedContentBlocks = [
  {
    key: "hero",
    eyebrow: "Winter Edit",
    title: "Quiet luxury, made to last",
    body: null,
    ctaLabel: "Shop the edit",
    ctaHref: "/winter-edit",
    imageUrl: img("photo-1490481651871-ab68de25d43d", 2000),
    imageAlt: "Model in a tailored winter coat",
  },
  {
    key: "editorial",
    eyebrow: "The Atelier",
    title: "Craft you can feel",
    body: "Every piece is cut from considered materials and finished by hand, built to be worn for years rather than seasons.",
    ctaLabel: "Our story",
    ctaHref: "/about",
    imageUrl: img("photo-1496747611176-843222e1e57c", 1400),
    imageAlt: "Close view of fabric and tailoring details",
  },
] as const;

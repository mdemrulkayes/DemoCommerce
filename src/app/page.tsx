import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CollectionGrid } from "@/components/collection-grid";
import { Loader, SectionLoader } from "@/components/loader";
import { ProductCard } from "@/components/product-card";
import {
  getContentBlock,
  getFeaturedCollections,
  getProducts,
} from "@/lib/catalog-queries";

// Every section loads its own data from the DB and streams in behind a loader.
export default function Home() {
  return (
    <main className="flex-1">
      <Suspense fallback={<HeroLoader />}>
        <Hero />
      </Suspense>

      <Suspense fallback={<SectionLoader label="Loading collections" />}>
        <Collections />
      </Suspense>

      <Suspense fallback={<SectionLoader label="Loading new arrivals" minHeight="28rem" />}>
        <NewArrivals />
      </Suspense>

      <Suspense fallback={<SectionLoader label="Loading story" />}>
        <Editorial />
      </Suspense>
    </main>
  );
}

function HeroLoader() {
  return (
    <section className="flex h-[70svh] min-h-[28rem] items-center justify-center bg-subtle lg:h-[calc(100svh-4rem)]">
      <Loader label="Loading" />
    </section>
  );
}

/** Hero: full-bleed editorial image, text anchored bottom-left. */
async function Hero() {
  const hero = await getContentBlock("hero");
  if (!hero) return null;
  return (
    <section className="relative h-[70svh] min-h-[28rem] lg:h-[calc(100svh-4rem)]">
      <Image
        src={hero.image}
        alt={hero.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
      <div className="container-page absolute inset-x-0 bottom-0 pb-10 text-white lg:pb-16">
        <p className="text-label">{hero.eyebrow}</p>
        <h1 className="text-display mt-3 max-w-2xl uppercase">{hero.title}</h1>
        <Link
          href={hero.cta.href}
          className="btn btn-responsive mt-6 border-white bg-white text-black hover:bg-transparent hover:text-white"
        >
          {hero.cta.label}
        </Link>
      </div>
    </section>
  );
}

async function Collections() {
  const collections = await getFeaturedCollections();
  return (
    <section className="container-page section" aria-labelledby="collections-h">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id="collections-h" className="text-heading uppercase">
          Shop by collection
        </h2>
        <Link href="/collections" className="link-cta">View all</Link>
      </div>
      <CollectionGrid items={collections} />
    </section>
  );
}

async function NewArrivals() {
  const products = await getProducts();
  return (
    <section className="container-page section rule" aria-labelledby="products-h">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id="products-h" className="text-heading uppercase">
          New arrivals
        </h2>
        <Link href="/new" className="link-cta">Shop all</Link>
      </div>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}

/** Editorial split. */
async function Editorial() {
  const editorial = await getContentBlock("editorial");
  if (!editorial) return null;
  return (
    <section className="grid lg:grid-cols-2" aria-labelledby="editorial-h">
      <div className="relative aspect-4/3 lg:aspect-auto lg:min-h-[36rem]">
        <Image
          src={editorial.image}
          alt={editorial.alt}
          fill
          sizes="(min-width: 64rem) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col justify-center bg-subtle px-(--gutter) py-section-sm lg:px-16 lg:py-section">
        <p className="text-label text-muted">{editorial.eyebrow}</p>
        <h2 id="editorial-h" className="text-display mt-3 max-w-md uppercase">
          {editorial.title}
        </h2>
        {editorial.body ? <p className="mt-4 max-w-md">{editorial.body}</p> : null}
        <Link href={editorial.cta.href} className="btn btn-outline btn-responsive mt-8 self-start">
          {editorial.cta.label}
        </Link>
      </div>
    </section>
  );
}

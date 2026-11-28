import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBagButton } from "@/components/add-to-bag-button";
import { Loader } from "@/components/loader";
import { ProductCard } from "@/components/product-card";
import { StockStatus } from "@/components/stock-status";
import { formatPrice, resizeImage } from "@/lib/catalog";
import { getProduct, getProductSlugs, getRelated } from "@/lib/catalog-queries";

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return { title: `${product.name} | Maison`, description: product.description };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <main className="flex flex-1 items-center justify-center py-section" aria-busy="true">
      <Loader label="Loading product" />
    </main>
  );
}

async function ProductContent({
  params,
}: {
  params: PageProps<"/products/[slug]">["params"];
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const soldOut = product.stock <= 0;
  const related = await getRelated(product.slug);

  return (
    <main className="flex-1">
      <div className="container-page pt-4 pb-2">
        <nav aria-label="Breadcrumb" className="text-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="link-nav">Home</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/new" className="link-nav">{product.category}</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">{product.name}</li>
          </ol>
        </nav>
      </div>

      <section className="container-page grid gap-8 pb-section-sm lg:grid-cols-12 lg:gap-12 lg:pb-section">
        {/* Large imagery */}
        <div className="lg:col-span-7">
          <div className="relative aspect-4/5 overflow-hidden bg-subtle">
            <Image
              src={resizeImage(product.image, 1600)}
              alt={product.alt}
              fill
              priority
              sizes="(min-width: 64rem) 58vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Product information */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="text-label text-muted">{product.category}</p>
            <h1 className="text-display mt-3 uppercase">{product.name}</h1>
            <p className="text-heading mt-4">{formatPrice(product.price)}</p>

            <div className="mt-6">
              <StockStatus stock={product.stock} />
            </div>

            <p className="mt-6 max-w-md text-base leading-6">{product.description}</p>

            <div className="mt-8 flex flex-col gap-3">
              <AddToBagButton slug={product.slug} soldOut={soldOut} />
              <Link href="/" className="btn btn-outline btn-block">
                Continue shopping
              </Link>
            </div>

            <div className="mt-10 rule">
              <h2 className="text-label pt-6">Details</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {product.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className="mt-6 text-muted">SKU {product.sku}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page section rule" aria-labelledby="related-h">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="related-h" className="text-heading uppercase">You may also like</h2>
          <Link href="/new" className="link-cta">Shop all</Link>
        </div>
        <div className="product-grid">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}

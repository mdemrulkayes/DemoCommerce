import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";

/** Shared body of /new and collection pages. */
export function ProductListing({
  eyebrow,
  title,
  blurb,
  products,
}: {
  eyebrow: string;
  title: string;
  blurb?: string;
  products: Product[];
}) {
  return (
    <main className="flex-1">
      <div className="container-page pt-4 pb-2">
        <nav aria-label="Breadcrumb" className="text-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="link-nav">Home</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">{title}</li>
          </ol>
        </nav>
      </div>

      <header className="container-page pt-6 pb-8 lg:pt-10">
        <p className="text-label text-muted">{eyebrow}</p>
        <h1 className="text-display mt-3 uppercase">{title}</h1>
        {blurb ? <p className="mt-3 max-w-md text-muted">{blurb}</p> : null}
        <p className="mt-4 text-muted">
          {products.length} {products.length === 1 ? "piece" : "pieces"}
        </p>
      </header>

      <section className="container-page pb-section-sm lg:pb-section" aria-label={title}>
        {products.length === 0 ? (
          <p className="text-muted">Nothing here yet. Check back soon.</p>
        ) : (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

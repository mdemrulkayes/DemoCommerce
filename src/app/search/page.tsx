import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionLoader } from "@/components/loader";
import { ProductCard } from "@/components/product-card";
import { searchProducts } from "@/lib/catalog-queries";

export const metadata: Metadata = { title: "Search | Maison" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="flex-1">
      <div className="container-page py-section-sm lg:py-section">
        <p className="text-label text-muted">Search</p>
        <h1 className="text-display mt-3 uppercase">Find a product</h1>
        <Suspense fallback={<SectionLoader label="Searching" />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const products = q ? await searchProducts(q) : [];

  return (
    <>
      <form action="/search" role="search" className="mt-8 flex max-w-xl gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by product name"
          aria-label="Search by product name"
          className="field"
          autoFocus
        />
        <button type="submit" className="btn">Search</button>
      </form>

      <section className="mt-10 rule pt-8" aria-live="polite">
        {!q ? (
          <p className="text-muted">Type a product name to search.</p>
        ) : products.length === 0 ? (
          <p className="text-muted">No products match “{q}”.</p>
        ) : (
          <>
            <p className="mb-6 text-muted">
              {products.length} {products.length === 1 ? "result" : "results"} for “{q}”
            </p>
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}

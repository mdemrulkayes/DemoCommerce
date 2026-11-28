import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionGrid } from "@/components/collection-grid";
import { SectionLoader } from "@/components/loader";
import { getCollections } from "@/lib/catalog-queries";

export const metadata: Metadata = {
  title: "Collections | Maison",
  description: "Browse every collection.",
};

export default function CollectionsPage() {
  return (
    <main className="flex-1">
      <header className="container-page pt-10 pb-8">
        <p className="text-label text-muted">Browse</p>
        <h1 className="text-display mt-3 uppercase">Collections</h1>
      </header>
      <section className="container-page pb-section-sm lg:pb-section">
        <Suspense fallback={<SectionLoader label="Loading collections" minHeight="24rem" />}>
          <AllCollections />
        </Suspense>
      </section>
    </main>
  );
}

async function AllCollections() {
  return <CollectionGrid items={await getCollections()} />;
}

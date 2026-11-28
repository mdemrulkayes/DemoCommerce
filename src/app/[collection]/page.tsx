import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionLoader } from "@/components/loader";
import { ProductListing } from "@/components/product-listing";
import { getCollection, getCollectionSlugs } from "@/lib/catalog-queries";

// Handles /women, /men, /accessories, /winter-edit … any collection slug in the DB.
export async function generateStaticParams() {
  return (await getCollectionSlugs()).map((collection) => ({ collection }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[collection]">): Promise<Metadata> {
  const { collection: slug } = await params;
  const data = await getCollection(slug);
  if (!data) return {};
  return { title: `${data.collection.title} | Maison`, description: data.collection.blurb };
}

export default function CollectionPage({ params }: PageProps<"/[collection]">) {
  return (
    <Suspense fallback={<SectionLoader label="Loading collection" minHeight="60svh" />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({
  params,
}: {
  params: PageProps<"/[collection]">["params"];
}) {
  const { collection: slug } = await params;
  const data = await getCollection(slug);
  if (!data) notFound();
  return (
    <ProductListing
      eyebrow="Collection"
      title={data.collection.title}
      blurb={data.collection.blurb}
      products={data.products}
    />
  );
}

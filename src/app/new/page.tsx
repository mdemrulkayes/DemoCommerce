import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionLoader } from "@/components/loader";
import { ProductListing } from "@/components/product-listing";
import { getProducts } from "@/lib/catalog-queries";

export const metadata: Metadata = {
  title: "New | Maison",
  description: "The latest arrivals, newest first.",
};

export default function NewPage() {
  return (
    <Suspense fallback={<SectionLoader label="Loading new arrivals" minHeight="60svh" />}>
      <NewContent />
    </Suspense>
  );
}

async function NewContent() {
  const products = await getProducts();
  return (
    <ProductListing
      eyebrow="Just in"
      title="New"
      blurb="The latest arrivals, newest first."
      products={products}
    />
  );
}

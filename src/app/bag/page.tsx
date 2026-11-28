import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BagLines } from "@/components/bag-lines";
import { CheckoutButton } from "@/components/checkout-button";
import { SectionLoader } from "@/components/loader";
import { formatPrice } from "@/lib/catalog";
import { requireUser } from "@/lib/session";
import { getBag } from "@/lib/shop";

export const metadata: Metadata = { title: "Bag | Maison" };

export default function BagPage({ searchParams }: PageProps<"/bag">) {
  return (
    <Suspense fallback={<SectionLoader label="Loading bag" />}>
      <BagContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BagContent({ searchParams }: { searchParams: PageProps<"/bag">["searchParams"] }) {
  const user = await requireUser("/bag");
  const [bag, sp] = await Promise.all([getBag(user.id), searchParams]);

  return (
    <main className="flex-1">
      <div className="container-page py-section-sm lg:py-section">
        <h1 className="text-display uppercase">Your bag</h1>

        {sp.cancelled && (
          <p className="panel mt-6" role="status">
            Checkout cancelled. Your items are still in your bag.
          </p>
        )}

        {bag.lines.length === 0 ? (
          <div className="mt-10 rule pt-10">
            <p>Your bag is empty.</p>
            <Link href="/new" className="btn btn-responsive mt-6">Shop new arrivals</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 rule pt-10 lg:grid-cols-12 lg:gap-16">
            <section className="lg:col-span-8" aria-label="Items">
              <BagLines lines={bag.lines} />
            </section>

            <aside className="lg:col-span-4">
              <div className="panel lg:sticky lg:top-24">
                <h2 className="text-label">Summary</h2>
                <dl className="mt-6 flex flex-col gap-3">
                  <div className="flex justify-between">
                    <dt>Items</dt>
                    <dd>{bag.count}</dd>
                  </div>
                  <div className="flex justify-between text-base">
                    <dt>Subtotal</dt>
                    <dd>{formatPrice(bag.subtotal)}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-muted">Taxes and shipping calculated at payment.</p>
                <div className="mt-6">
                  <CheckoutButton disabled={!bag.canCheckout} />
                </div>
                <Link href="/new" className="btn btn-outline btn-block mt-3">
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BagLines } from "@/components/bag-lines";
import { SectionLoader } from "@/components/loader";
import { OrderCard } from "@/components/order-card";
import { SignOutButton } from "@/components/sign-out-button";
import { formatPrice } from "@/lib/catalog";
import { requireUser } from "@/lib/session";
import { getBag, getOrders } from "@/lib/shop";

export const metadata: Metadata = { title: "Account | Maison" };

export default function AccountPage() {
  return (
    <Suspense fallback={<SectionLoader label="Loading account" />}>
      <AccountContent />
    </Suspense>
  );
}

const memberFmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

async function AccountContent() {
  const user = await requireUser("/account");
  const [bag, orders] = await Promise.all([getBag(user.id), getOrders(user.id)]);
  // Cancelled attempts are noise in a purchase history; show paid + awaiting payment.
  const history = orders.filter((o) => o.status !== "cancelled");

  return (
    <main className="flex-1">
      <div className="container-page py-section-sm lg:py-section">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-label text-muted">Your account</p>
            <h1 className="text-display mt-3 uppercase">{user.name}</h1>
            <p className="mt-3 text-muted">
              {user.email} · Member since {memberFmt.format(user.createdAt)}
            </p>
          </div>
          <SignOutButton className="btn btn-outline" />
        </header>

        <section className="mt-12 rule pt-8" aria-labelledby="bag-h">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="bag-h" className="text-heading uppercase">Current bag</h2>
            {bag.lines.length > 0 && <Link href="/bag" className="link-cta">Edit bag</Link>}
          </div>
          {bag.lines.length === 0 ? (
            <p className="text-muted">
              Nothing in your bag. <Link href="/new" className="link text-foreground">Shop new arrivals</Link>
            </p>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <BagLines lines={bag.lines} editable={false} />
              </div>
              <div className="panel h-fit lg:col-span-4">
                <p className="flex justify-between text-base">
                  <span>Subtotal</span>
                  <span>{formatPrice(bag.subtotal)}</span>
                </p>
                <Link href="/bag" className="btn btn-block mt-6">Go to checkout</Link>
              </div>
            </div>
          )}
        </section>

        <section className="mt-12 rule pt-8" aria-labelledby="orders-h">
          <h2 id="orders-h" className="mb-6 text-heading uppercase">Purchase history</h2>
          {history.length === 0 ? (
            <p className="text-muted">No orders yet.</p>
          ) : (
            <div className="flex flex-col gap-6">
              {history.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

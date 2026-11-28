import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionLoader } from "@/components/loader";
import { OrderCard } from "@/components/order-card";
import { fulfillOrder, paymentIntentId } from "@/lib/checkout";
import { requireUser } from "@/lib/session";
import { getOrder } from "@/lib/shop";
import { getStripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Thank you | Maison" };

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <Suspense fallback={<SectionLoader label="Confirming payment" />}>
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SuccessContent({
  searchParams,
}: {
  searchParams: PageProps<"/checkout/success">["searchParams"];
}) {
  const user = await requireUser("/account");
  const sessionId = (await searchParams).session_id;
  if (typeof sessionId !== "string" || !sessionId.startsWith("cs_")) redirect("/account");

  let session;
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId);
  } catch {
    redirect("/account");
  }
  const orderId = session.metadata?.orderId;
  if (!orderId) redirect("/account");

  // Don't wait for the webhook: confirm payment straight from Stripe (idempotent).
  if (session.payment_status === "paid") {
    await fulfillOrder(orderId, paymentIntentId(session.payment_intent));
  }
  const order = await getOrder(user.id, orderId); // scoped to the signed-in user
  if (!order) redirect("/account");

  const paid = order.status === "paid";

  return (
    <main className="flex-1">
      <div className="container-page py-section-sm lg:py-section">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-label text-muted">{paid ? "Order confirmed" : "Payment processing"}</p>
          <h1 className="text-display mt-3 uppercase">
            {paid ? "Thank you" : "Almost there"}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-6">
            {paid
              ? `Thank you, ${user.name.split(" ")[0]}. Your payment was received and your order is being prepared. A receipt is on its way to ${user.email}.`
              : "We're waiting for your payment to be confirmed. This page will show your order in your account once it clears."}
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-2xl text-left">
          <OrderCard order={order} />
        </div>

        <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/account" className="btn btn-responsive">View my orders</Link>
          <Link href="/new" className="btn btn-outline btn-responsive">Continue shopping</Link>
        </div>
      </div>
    </main>
  );
}

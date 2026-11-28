// Order placement + stock reservation + Stripe fulfilment.
//
// Flow: placeOrder() creates a `pending` order and RESERVES stock (atomic conditional
// decrement, so stock can never go negative). Paid -> fulfillOrder(). Abandoned /
// expired / failed -> cancelOrder(), which puts the stock back. Both are idempotent.
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db } from "@/db";
import { cartItems, carts, orderItems, orders, stock } from "@/db/schema";
import { getStripe, siteUrl } from "@/lib/stripe";

/** Stripe's minimum Checkout Session lifetime is 30 minutes. */
const SESSION_TTL_MIN = 30;
const STALE_AFTER_MIN = SESSION_TTL_MIN + 5;

export class CheckoutError extends Error {}

/** Stock changed: drop cached product reads (immediate expiry). */
export function invalidateProducts(slugs: string[] = []) {
  for (const tag of ["products", ...slugs.map((s) => `product-${s}`)]) {
    revalidateTag(tag, { expire: 0 });
  }
}

// -------------------------------------------------------------- place order

export async function placeOrder(user: { id: string; email: string }): Promise<string> {
  await releaseStaleOrders();
  await cancelPendingOrdersFor(user.id); // one live checkout per user; frees their earlier reservation

  const order = await db.transaction(async (tx) => {
    const cart = await tx.query.carts.findFirst({
      where: eq(carts.userId, user.id),
      with: {
        items: {
          with: { product: { with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)], limit: 1 } } } },
        },
      },
    });
    if (!cart || cart.items.length === 0) throw new CheckoutError("Your bag is empty.");

    // Stable order avoids deadlocks between concurrent checkouts.
    const lines = [...cart.items].sort((a, b) => a.productId.localeCompare(b.productId));

    // Reserve stock. Fails (0 rows) if not enough units left.
    for (const l of lines) {
      const res = await tx
        .update(stock)
        .set({ quantity: sql`${stock.quantity} - ${l.quantity}`, updatedAt: new Date() })
        .where(and(eq(stock.productId, l.productId), sql`${stock.quantity} >= ${l.quantity}`))
        .returning({ productId: stock.productId });
      if (res.length === 0) {
        throw new CheckoutError(
          `Sorry, "${l.product.name}" no longer has enough stock. Update your bag and try again.`,
        );
      }
    }

    const total = lines.reduce((s, l) => s + l.product.priceCents * l.quantity, 0);
    const [created] = await tx
      .insert(orders)
      .values({ userId: user.id, totalCents: total })
      .returning();
    await tx.insert(orderItems).values(
      lines.map((l) => ({
        orderId: created.id,
        productId: l.productId,
        productSlug: l.product.slug,
        name: l.product.name,
        imageUrl: l.product.images[0]?.url ?? null,
        unitPriceCents: l.product.priceCents,
        quantity: l.quantity,
      })),
    );
    return { id: created.id, lines };
  });

  invalidateProducts(order.lines.map((l) => l.product.slug));

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      customer_email: user.email,
      metadata: { orderId: order.id },
      payment_intent_data: { metadata: { orderId: order.id } },
      expires_at: Math.floor(Date.now() / 1000) + SESSION_TTL_MIN * 60,
      line_items: order.lines.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: "usd",
          unit_amount: l.product.priceCents,
          product_data: {
            name: l.product.name,
            ...(l.product.images[0] ? { images: [l.product.images[0].url] } : {}),
          },
        },
      })),
      success_url: `${siteUrl()}/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/checkout/cancel?order=${order.id}`,
    });
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    await db.update(orders).set({ stripeSessionId: session.id }).where(eq(orders.id, order.id));
    return session.url;
  } catch (err) {
    await cancelOrder(order.id); // give the stock back
    console.error("Stripe session creation failed", err);
    throw new CheckoutError("We couldn't start payment. Please try again.");
  }
}

// ------------------------------------------------------------ cancel / release

/** Cancel a pending order and restore its reserved stock. Idempotent. */
export async function cancelOrder(orderId: string): Promise<boolean> {
  const slugs = await db.transaction(async (tx) => {
    const [o] = await tx
      .update(orders)
      .set({ status: "cancelled", cancelledAt: new Date() })
      .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
      .returning({ id: orders.id });
    if (!o) return null;
    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    for (const i of items.sort((a, b) => a.productId.localeCompare(b.productId))) {
      await tx
        .update(stock)
        .set({ quantity: sql`${stock.quantity} + ${i.quantity}`, updatedAt: new Date() })
        .where(eq(stock.productId, i.productId));
    }
    return items.map((i) => i.productSlug);
  });
  if (!slugs) return false;
  invalidateProducts(slugs);
  return true;
}

/** Expire the Stripe session, then cancel. If it was paid in the meantime, fulfil instead. */
async function expireAndCancel(order: { id: string; stripeSessionId: string | null }) {
  if (order.stripeSessionId) {
    const stripe = getStripe();
    try {
      await stripe.checkout.sessions.expire(order.stripeSessionId);
    } catch {
      const s = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      if (s.payment_status === "paid") {
        await fulfillOrder(order.id, paymentIntentId(s.payment_intent));
        return;
      }
    }
  }
  await cancelOrder(order.id);
}

async function cancelPendingOrdersFor(userId: string) {
  const pending = await db
    .select({ id: orders.id, stripeSessionId: orders.stripeSessionId })
    .from(orders)
    .where(and(eq(orders.userId, userId), eq(orders.status, "pending")));
  for (const o of pending) await expireAndCancel(o);
}

/** Abandoned checkouts (any user) older than the session lifetime free their stock. */
export async function releaseStaleOrders() {
  const cutoff = new Date(Date.now() - STALE_AFTER_MIN * 60_000);
  const stale = await db
    .select({ id: orders.id, stripeSessionId: orders.stripeSessionId })
    .from(orders)
    .where(and(eq(orders.status, "pending"), lt(orders.createdAt, cutoff)));
  for (const o of stale) await expireAndCancel(o);
}

// ------------------------------------------------------------------ fulfil

export const paymentIntentId = (pi: string | { id: string } | null) =>
  typeof pi === "string" ? pi : (pi?.id ?? null);

/** Mark paid + clear purchased items from the bag. Idempotent. */
export async function fulfillOrder(orderId: string, paymentIntent: string | null) {
  const result = await db.transaction(async (tx) => {
    const [o] = await tx
      .update(orders)
      .set({ status: "paid", paidAt: new Date(), stripePaymentIntentId: paymentIntent })
      .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
      .returning({ userId: orders.userId });
    if (!o) return null;
    const items = await tx
      .select({ productId: orderItems.productId })
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));
    const [cart] = await tx.select({ id: carts.id }).from(carts).where(eq(carts.userId, o.userId));
    if (cart && items.length) {
      await tx.delete(cartItems).where(
        and(
          eq(cartItems.cartId, cart.id),
          inArray(cartItems.productId, items.map((i) => i.productId)),
        ),
      );
    }
    return true;
  });
  if (result) return;

  // Not pending: fine if already paid. If it was cancelled (stock released) but money
  // arrived anyway, refund rather than oversell.
  const [o] = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, orderId));
  if (o?.status === "cancelled" && paymentIntent) {
    console.error(`Order ${orderId} paid after cancellation; refunding ${paymentIntent}`);
    await getStripe().refunds.create({ payment_intent: paymentIntent });
  }
}

import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { cancelOrder } from "@/lib/checkout";
import { getSession } from "@/lib/session";
import { getStripe } from "@/lib/stripe";

/** Stripe sends the shopper here when they leave checkout: release the reserved stock. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("order");
  const session = await getSession();

  if (session && orderId && /^[0-9a-f-]{36}$/i.test(orderId)) {
    const [o] = await db
      .select({ stripeSessionId: orders.stripeSessionId })
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, session.user.id), eq(orders.status, "pending")));
    if (o) {
      try {
        if (o.stripeSessionId) await getStripe().checkout.sessions.expire(o.stripeSessionId);
      } catch {
        // already expired/completed: cancelOrder is a no-op unless still pending
      }
      await cancelOrder(orderId);
    }
  }
  return Response.redirect(new URL("/bag?cancelled=1", url), 303);
}

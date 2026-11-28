import { fulfillOrder, paymentIntentId } from "@/lib/checkout";
import { getSession } from "@/lib/session";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe's success_url. Confirms payment and clears the bag BEFORE redirecting, so the
 * thank-you page (and its header bag count) render with up-to-date data.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("session_id");
  const session = await getSession();
  if (!session || !sessionId?.startsWith("cs_")) {
    return Response.redirect(new URL("/account", url), 303);
  }

  try {
    const s = await getStripe().checkout.sessions.retrieve(sessionId);
    const orderId = s.metadata?.orderId;
    if (orderId && s.payment_status === "paid") {
      await fulfillOrder(orderId, paymentIntentId(s.payment_intent));
    }
  } catch (err) {
    console.error("Checkout completion failed", err);
  }
  return Response.redirect(
    new URL(`/checkout/success?session_id=${encodeURIComponent(sessionId)}`, url),
    303,
  );
}

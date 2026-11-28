"use server";

import { eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { cartItems, carts, products, stock } from "@/db/schema";
import { CheckoutError, placeOrder } from "@/lib/checkout";
import { getSession } from "@/lib/session";

export type ActionState = { error?: string; ok?: boolean } | undefined;

async function stockFor(productId: string) {
  const [row] = await db
    .select({ qty: stock.quantity })
    .from(stock)
    .where(eq(stock.productId, productId));
  return row?.qty ?? 0;
}

async function ensureCart(userId: string) {
  const [cart] = await db
    .insert(carts)
    .values({ userId })
    .onConflictDoUpdate({ target: carts.userId, set: { updatedAt: new Date() } })
    .returning({ id: carts.id });
  return cart.id;
}

/** Add one unit to the bag, never beyond what is in stock. */
export async function addToBag(
  slug: string,
  ..._formState: [prev: ActionState, formData?: FormData]
): Promise<ActionState> {
  const session = await getSession();
  if (!session) redirect(`/sign-in?next=${encodeURIComponent(`/products/${slug}`)}`);

  const [product] = await db
    .select({ id: products.id, name: products.name })
    .from(products)
    .where(eq(products.slug, slug));
  if (!product) return { error: "Product not found." };

  const available = await stockFor(product.id);
  if (available <= 0) return { error: "This product is out of stock." };

  const cartId = await ensureCart(session.user.id);
  const [existing] = await db
    .select({ quantity: cartItems.quantity })
    .from(cartItems)
    .where(sql`${cartItems.cartId} = ${cartId} and ${cartItems.productId} = ${product.id}`);

  const next = (existing?.quantity ?? 0) + 1;
  if (next > available) {
    return { error: `Only ${available} available. You already have ${existing?.quantity ?? 0} in your bag.` };
  }

  await db
    .insert(cartItems)
    .values({ cartId, productId: product.id, quantity: next })
    .onConflictDoUpdate({
      target: [cartItems.cartId, cartItems.productId],
      set: { quantity: next },
    });
  refresh();
  return { ok: true };
}

/** Set a bag line's quantity (0 removes it). Clamped to stock. */
export async function setBagQuantity(productId: string, quantity: number): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/bag");

  const [cart] = await db.select({ id: carts.id }).from(carts).where(eq(carts.userId, session.user.id));
  if (!cart) return;

  const qty = Math.min(Math.max(0, Math.floor(quantity)), await stockFor(productId));
  if (qty <= 0) {
    await db.delete(cartItems).where(sql`${cartItems.cartId} = ${cart.id} and ${cartItems.productId} = ${productId}`);
  } else {
    await db
      .update(cartItems)
      .set({ quantity: qty })
      .where(sql`${cartItems.cartId} = ${cart.id} and ${cartItems.productId} = ${productId}`);
  }
  refresh();
}

/** Place order (reserves stock) and send the user to Stripe Checkout. */
export async function checkout(
  ..._formState: [prev: ActionState, formData?: FormData]
): Promise<ActionState> {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/bag");

  let url: string;
  try {
    url = await placeOrder({ id: session.user.id, email: session.user.email });
  } catch (err) {
    if (err instanceof CheckoutError) return { error: err.message };
    console.error(err);
    return { error: "Something went wrong. Please try again." };
  }
  redirect(url);
}

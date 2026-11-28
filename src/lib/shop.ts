// User-specific, uncached reads: bag + order history. Money converted to dollars here.
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, carts, orders, type OrderStatus } from "@/db/schema";

export type BagLine = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  alt: string;
  unitPrice: number;
  quantity: number;
  /** Units currently in stock. */
  stock: number;
  /** Quantity asked for exceeds what is in stock. */
  insufficient: boolean;
};

export type Bag = { lines: BagLine[]; subtotal: number; count: number; canCheckout: boolean };

export async function getBag(userId: string): Promise<Bag> {
  const cart = await db.query.carts.findFirst({
    where: eq(carts.userId, userId),
    with: {
      items: {
        orderBy: desc(cartItems.createdAt),
        with: {
          product: {
            with: { stock: true, images: { orderBy: (i, { asc }) => [asc(i.sortOrder)], limit: 1 } },
          },
        },
      },
    },
  });

  const lines: BagLine[] = (cart?.items ?? []).map((i) => {
    const stock = i.product.stock?.quantity ?? 0;
    const cover = i.product.images[0];
    return {
      productId: i.productId,
      slug: i.product.slug,
      name: i.product.name,
      image: cover?.url ?? "",
      alt: cover?.alt ?? i.product.name,
      unitPrice: i.product.priceCents / 100,
      quantity: i.quantity,
      stock,
      insufficient: i.quantity > stock,
    };
  });

  return {
    lines,
    subtotal: lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
    count: lines.reduce((s, l) => s + l.quantity, 0),
    canCheckout: lines.length > 0 && lines.every((l) => !l.insufficient),
  };
}

export async function getBagCount(userId: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`coalesce(sum(${cartItems.quantity}), 0)::int` })
    .from(cartItems)
    .innerJoin(carts, eq(carts.id, cartItems.cartId))
    .where(eq(carts.userId, userId));
  return row?.n ?? 0;
}

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: Date;
  paidAt: Date | null;
  items: { slug: string; name: string; image: string | null; unitPrice: number; quantity: number }[];
};

const toSummary = (o: Awaited<ReturnType<typeof loadOrders>>[number]): OrderSummary => ({
  id: o.id,
  status: o.status,
  total: o.totalCents / 100,
  createdAt: o.createdAt,
  paidAt: o.paidAt,
  items: o.items.map((i) => ({
    slug: i.productSlug,
    name: i.name,
    image: i.imageUrl,
    unitPrice: i.unitPriceCents / 100,
    quantity: i.quantity,
  })),
});

const loadOrders = (userId: string) =>
  db.query.orders.findMany({
    where: eq(orders.userId, userId),
    orderBy: desc(orders.createdAt),
    with: { items: true },
  });

/** All of a user's orders, newest first (pending, paid and cancelled). */
export async function getOrders(userId: string): Promise<OrderSummary[]> {
  return (await loadOrders(userId)).map(toSummary);
}

export async function getOrder(userId: string, orderId: string): Promise<OrderSummary | undefined> {
  const o = await db.query.orders.findFirst({
    where: (t, { and, eq }) => and(eq(t.id, orderId), eq(t.userId, userId)),
    with: { items: true },
  });
  return o ? toSummary(o) : undefined;
}

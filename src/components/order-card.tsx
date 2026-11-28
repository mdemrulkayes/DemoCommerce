import Image from "next/image";
import Link from "next/link";
import { formatPrice, resizeImage } from "@/lib/catalog";
import type { OrderSummary } from "@/lib/shop";

const STATUS_LABEL: Record<OrderSummary["status"], string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  cancelled: "Cancelled",
};

const dateFmt = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

export function OrderCard({ order }: { order: OrderSummary }) {
  return (
    <article className="panel" aria-label={`Order ${order.id.slice(0, 8)}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div>
          <p className="text-label">Order {order.id.slice(0, 8).toUpperCase()}</p>
          <p className="mt-1 text-muted">{dateFmt.format(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-label" data-status={order.status}>
            {STATUS_LABEL[order.status]}
          </p>
          <p className="mt-1">{formatPrice(order.total)}</p>
        </div>
      </header>

      <ul className="mt-6 flex flex-col gap-4 rule pt-6">
        {order.items.map((i) => (
          <li key={i.slug} className="flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden bg-subtle">
              {i.image && (
                <Image src={resizeImage(i.image, 200)} alt="" fill sizes="64px" className="object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${i.slug}`} className="product-name link">
                {i.name}
              </Link>
              <p className="product-price">Qty {i.quantity}</p>
            </div>
            <p>{formatPrice(i.unitPrice * i.quantity)}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}

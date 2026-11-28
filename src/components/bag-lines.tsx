import Image from "next/image";
import Link from "next/link";
import { QuantityControls } from "@/components/bag-controls";
import { formatPrice, resizeImage } from "@/lib/catalog";
import type { BagLine } from "@/lib/shop";

export function BagLines({ lines, editable = true }: { lines: BagLine[]; editable?: boolean }) {
  return (
    <ul className="flex flex-col">
      {lines.map((l) => (
        <li key={l.productId} className="flex gap-4 py-6 first:pt-0 [&:not(:first-child)]:rule">
          <Link href={`/products/${l.slug}`} className="relative aspect-4/5 w-24 shrink-0 overflow-hidden bg-subtle sm:w-32">
            {l.image && (
              <Image src={resizeImage(l.image, 400)} alt={l.alt} fill sizes="128px" className="object-cover" />
            )}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex justify-between gap-4">
              <Link href={`/products/${l.slug}`} className="product-name link">
                {l.name}
              </Link>
              <p>{formatPrice(l.unitPrice * l.quantity)}</p>
            </div>
            <p className="product-price">{formatPrice(l.unitPrice)} each</p>
            {l.insufficient && (
              <p className="text-danger" role="alert">
                {l.stock <= 0 ? "Now out of stock. Remove to continue." : `Only ${l.stock} left. Reduce quantity to continue.`}
              </p>
            )}
            {editable ? (
              <div className="mt-auto pt-2">
                <QuantityControls productId={l.productId} quantity={l.quantity} max={l.stock} />
              </div>
            ) : (
              <p className="product-price">Qty {l.quantity}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

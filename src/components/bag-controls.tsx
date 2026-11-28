"use client";

import { useTransition } from "react";
import { setBagQuantity } from "@/app/actions";

export function QuantityControls({
  productId,
  quantity,
  max,
}: {
  productId: string;
  quantity: number;
  max: number;
}) {
  const [pending, start] = useTransition();
  const set = (q: number) => start(() => setBagQuantity(productId, q));

  return (
    <div className="flex items-center gap-4" aria-busy={pending}>
      <div className="inline-flex items-center border border-line">
        <button
          type="button"
          aria-label="Decrease quantity"
          className="size-9 disabled:opacity-40"
          disabled={pending || quantity <= 1}
          onClick={() => set(quantity - 1)}
        >
          −
        </button>
        <span className="w-8 text-center" aria-live="polite">{quantity}</span>
        <button
          type="button"
          aria-label="Increase quantity"
          className="size-9 disabled:opacity-40"
          disabled={pending || quantity >= max}
          onClick={() => set(quantity + 1)}
        >
          +
        </button>
      </div>
      <button type="button" className="link text-muted" disabled={pending} onClick={() => set(0)}>
        Remove
      </button>
    </div>
  );
}

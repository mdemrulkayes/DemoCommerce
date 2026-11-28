"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addToBag, type ActionState } from "@/app/actions";

export function AddToBagButton({ slug, soldOut }: { slug: string; soldOut: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addToBag.bind(null, slug),
    undefined,
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <button
        type="submit"
        className="btn btn-block"
        disabled={soldOut || pending}
        aria-disabled={soldOut || pending}
      >
        {soldOut ? "Out of stock" : pending ? "Adding…" : "Add to bag"}
      </button>
      <div aria-live="polite" className="min-h-4">
        {state?.error && <p className="text-danger">{state.error}</p>}
        {state?.ok && (
          <p>
            Added to your bag.{" "}
            <Link href="/bag" className="link">
              View bag
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}

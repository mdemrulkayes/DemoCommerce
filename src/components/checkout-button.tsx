"use client";

import { useActionState } from "react";
import { checkout, type ActionState } from "@/app/actions";

export function CheckoutButton({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(checkout, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <button type="submit" className="btn btn-block" disabled={disabled || pending}>
        {pending ? "Redirecting to payment…" : "Checkout"}
      </button>
      <div aria-live="polite">{state?.error && <p className="text-danger">{state.error}</p>}</div>
    </form>
  );
}

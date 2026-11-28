"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const isUp = mode === "sign-up";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));

    if (isUp && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setPending(true);
    const { error } = isUp
      ? await authClient.signUp.email({ name: String(f.get("name")).trim(), email, password })
      : await authClient.signIn.email({ email, password });
    if (error) {
      setPending(false);
      setError(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const qs = next === "/account" ? "" : `?next=${encodeURIComponent(next)}`;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate={false}>
      {isUp && (
        <label className="flex flex-col gap-2">
          <span className="text-label">Name</span>
          <input name="name" required autoComplete="name" className="field" />
        </label>
      )}
      <label className="flex flex-col gap-2">
        <span className="text-label">Email</span>
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-label">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={isUp ? 8 : undefined}
          autoComplete={isUp ? "new-password" : "current-password"}
          className="field"
        />
        {isUp && <span className="text-muted">At least 8 characters.</span>}
      </label>

      <div aria-live="polite">{error && <p className="text-danger">{error}</p>}</div>

      <button type="submit" className="btn btn-block" disabled={pending}>
        {pending ? "Please wait…" : isUp ? "Create account" : "Sign in"}
      </button>

      <p className="text-muted">
        {isUp ? "Already have an account? " : "New to Maison? "}
        <Link href={`${isUp ? "/sign-in" : "/sign-up"}${qs}`} className="link text-foreground">
          {isUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Current session (or null). Dynamic: call only inside <Suspense> or an action. */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/** Session user or redirect to sign-in (with a return path). */
export async function requireUser(returnTo: string) {
  const session = await getSession();
  if (!session) redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
  return session.user;
}

/** Only allow same-site relative paths as post-login redirects. */
export function safeNext(next: string | string[] | undefined, fallback = "/account") {
  const v = Array.isArray(next) ? next[0] : next;
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}

import Link from "next/link";
import { connection } from "next/server";
import { getBagCount } from "@/lib/shop";
import { getSession } from "@/lib/session";

/** Right-hand header links. Reads the session, so render inside <Suspense>. */
export async function HeaderActions() {
  await connection();
  const session = await getSession();
  const count = session ? await getBagCount(session.user.id) : 0;
  return (
    <>
      {session ? (
        <Link href="/account" className="link-nav max-w-48 truncate" title="Your account">
          {session.user.name}
        </Link>
      ) : (
        <Link href="/sign-in" className="link-nav">Sign in</Link>
      )}
      <Link href="/bag" className="link-nav">Bag ({count})</Link>
    </>
  );
}

export function HeaderActionsFallback() {
  return (
    <>
      <Link href="/sign-in" className="link-nav">Sign in</Link>
      <Link href="/bag" className="link-nav">Bag</Link>
    </>
  );
}

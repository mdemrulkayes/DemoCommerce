import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getSession, safeNext } from "@/lib/session";

/** Shared sign-in / sign-up page body. Reads session + searchParams: render inside <Suspense>. */
export async function AuthPage({
  mode,
  searchParams,
}: {
  mode: "sign-in" | "sign-up";
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const next = safeNext((await searchParams).next);
  if (await getSession()) redirect(next);

  const isUp = mode === "sign-up";
  return (
    <main className="flex-1">
      <div className="container-page py-section-sm lg:py-section">
        <div className="mx-auto w-full max-w-md">
          <p className="text-label text-muted">{isUp ? "Join Maison" : "Welcome back"}</p>
          <h1 className="text-display mt-3 uppercase">{isUp ? "Create account" : "Sign in"}</h1>
          <p className="mt-4 text-muted">
            {isUp
              ? "Save your bag and follow your orders."
              : "Access your bag, orders and details."}
          </p>
          <div className="mt-8 rule pt-8">
            <AuthForm mode={mode} next={next} />
          </div>
        </div>
      </div>
    </main>
  );
}

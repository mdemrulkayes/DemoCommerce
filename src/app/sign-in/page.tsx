import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth-page";
import { SectionLoader } from "@/components/loader";

export const metadata: Metadata = { title: "Sign in | Maison" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <Suspense fallback={<SectionLoader />}>
      <AuthPage mode="sign-in" searchParams={searchParams} />
    </Suspense>
  );
}

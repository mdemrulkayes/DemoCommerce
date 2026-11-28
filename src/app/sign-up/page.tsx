import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth-page";
import { SectionLoader } from "@/components/loader";

export const metadata: Metadata = { title: "Create account | Maison" };

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <Suspense fallback={<SectionLoader />}>
      <AuthPage mode="sign-up" searchParams={searchParams} />
    </Suspense>
  );
}

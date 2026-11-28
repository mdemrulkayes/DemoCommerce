import { Suspense } from "react";
import Link from "next/link";
import { HeaderActions, HeaderActionsFallback } from "@/components/header-actions";
import { getFeaturedCollections } from "@/lib/catalog-queries";

/** "New" is always first; the rest come from featured collections in the DB. */
export async function SiteHeader() {
  const featured = await getFeaturedCollections();
  const nav = [
    { label: "New", href: "/new" },
    ...featured.map((c) => ({ label: c.title, href: `/${c.slug}` })),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background">
      <div className="container-page flex h-14 items-center justify-between gap-6 lg:h-16">
        <Link href="/" className="text-label text-sm tracking-[0.3em]">
          Maison
        </Link>

        <nav aria-label="Primary" className="hidden gap-8 md:flex">
          {nav.map((i) => (
            <Link key={i.href} href={i.href} className="link-nav">
              {i.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link href="/search" className="link-nav">Search</Link>
          <Suspense fallback={<HeaderActionsFallback />}>
            <HeaderActions />
          </Suspense>
        </div>
      </div>

      {/* Mobile nav: horizontal scroll row */}
      <nav
        aria-label="Primary mobile"
        className="container-page flex gap-6 overflow-x-auto border-t border-line py-3 md:hidden"
      >
        {nav.map((i) => (
          <Link key={i.href} href={i.href} className="link-nav shrink-0">
            {i.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

/** Shown while the nav loads from the DB: brand + right-hand links only. */
export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background">
      <div className="container-page flex h-14 items-center justify-between gap-6 lg:h-16">
        <Link href="/" className="text-label text-sm tracking-[0.3em]">
          Maison
        </Link>
        <div className="flex items-center gap-5">
          <Link href="/search" className="link-nav">Search</Link>
          <HeaderActionsFallback />
        </div>
      </div>
    </header>
  );
}

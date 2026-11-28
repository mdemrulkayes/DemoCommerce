import Link from "next/link";

export default function CollectionNotFound() {
  return (
    <main className="container-page section flex-1">
      <p className="text-label text-muted">404</p>
      <h1 className="text-display mt-3 uppercase">Page not found</h1>
      <p className="mt-4 max-w-md text-muted">
        This page doesn&rsquo;t exist or the link is incorrect.
      </p>
      <Link href="/" className="btn btn-responsive mt-8">Back to home</Link>
    </main>
  );
}

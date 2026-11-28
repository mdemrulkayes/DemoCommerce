import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/lib/catalog";

export function CollectionGrid({ items }: { items: Collection[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
      {items.map((c) => (
        <li key={c.slug}>
          <Link href={`/${c.slug}`} className="group block">
            <div className="relative aspect-4/5 overflow-hidden bg-subtle">
              <Image
                src={c.image}
                alt={c.alt}
                fill
                sizes="(min-width: 48rem) 33vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
              />
            </div>
            <h3 className="text-heading mt-4">{c.title}</h3>
            <p className="text-muted">{c.blurb}</p>
            <span className="link-cta mt-3 inline-block">Discover</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

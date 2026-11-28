import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/catalog";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article>
      <Link href={`/products/${product.slug}`} className="group block">
        <div className="relative media-product overflow-hidden">
          <Image
            src={product.image}
            alt={product.alt}
            fill
            sizes="(min-width: 80rem) 25vw, (min-width: 48rem) 33vw, 50vw"
            className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-3 text-muted">{product.category}</p>
        <p className="product-name mt-1">{product.name}</p>
        <p className="product-price">{formatPrice(product.price)}</p>
      </Link>
    </article>
  );
}

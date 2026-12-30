import Image from "next/image";
import Link from "next/link";
import { categoryLabel, getSection } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ImageIcon } from "@/components/icons";
import { StockBadge } from "./StockBadge";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];
  const subtitle =
    product.categories.map(categoryLabel).join(" · ") || getSection(product.section)?.label;
  const facts = [
    product.gsm ? `${product.gsm} GSM` : null,
    product.weightGrams ? `${product.weightGrams} g` : null,
    product.sizes.length ? product.sizes[0] + (product.sizes.length > 1 ? ` +${product.sizes.length - 1}` : "") : null,
  ].filter(Boolean);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-xl hover:shadow-brand-dark/10"
    >
      <div className="relative aspect-square overflow-hidden bg-cream">
        {image ? (
          <Image
            src={image.url}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-line">
            <ImageIcon width={48} height={48} />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <StockBadge status={product.stockStatus} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium tracking-wide text-accent uppercase">{subtitle}</p>
        <h3 className="mt-1 font-serif text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-brand">
          {product.name}
        </h3>
        {facts.length > 0 && (
          <p className="mt-2 text-sm text-muted">{facts.join("  ·  ")}</p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand">
          View details
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getSection } from "@/lib/catalog";
import { CATEGORY_VISUALS, SECTION_VISUALS } from "@/lib/imagery";
import { TOWEL_RANGE, towelImage, towelPath, type TowelProduct } from "@/lib/towelRange";

const towels = getSection("towels")!;

/**
 * All Towels: one photo card per category.
 * ?category=: one photo card per towel in that category; "View details" opens its page.
 */
export function TowelRange() {
  const params = useSearchParams();
  return <TowelRangeList category={params.get("category") ?? ""} />;
}

export function TowelRangeList({ category }: { category: string }) {
  const current = towels.categories.find((c) => c.id === category);
  if (!current) return <CategoryGrid />;

  const products = TOWEL_RANGE.filter((p) => p.category === current.id);
  return (
    <section aria-labelledby="range-title">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h2 id="range-title" className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
          {current.label}
        </h2>
        {products.length > 0 && (
          <p className="shrink-0 text-sm text-muted">
            {products.length} product{products.length === 1 ? "" : "s"}
          </p>
        )}
      </div>
      {products.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <TowelCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-cream px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-ink">Details shared on enquiry</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Tell us the size, GSM and quantity you need and we&apos;ll share what we can supply.
          </p>
          <Link href="/enquiry" className="btn-primary mt-6">
            Send your requirement
          </Link>
        </div>
      )}
    </section>
  );
}

function CategoryGrid() {
  return (
    <section aria-labelledby="range-title">
      <h2 id="range-title" className="border-b border-line pb-3 font-serif text-2xl font-semibold text-ink sm:text-3xl">
        Our Towel Range
      </h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {towels.categories.map((c) => {
          const v = CATEGORY_VISUALS[c.id] ?? SECTION_VISUALS.towels;
          return (
            <PhotoCard
              key={c.id}
              href={`${towels.path}?category=${c.id}#products`}
              image={v.image}
              alt={v.alt}
              position={v.position}
              title={c.label}
              action="View products"
            />
          );
        })}
      </div>
    </section>
  );
}

export function TowelCard({ product }: { product: TowelProduct }) {
  const img = towelImage(product);
  return (
    <PhotoCard
      href={towelPath(product)}
      image={img.src}
      alt={img.alt}
      position={img.position}
      title={product.name}
      action="View details"
    />
  );
}

/** Photo with a name underneath; the whole card is the link. */
function PhotoCard({
  href,
  image,
  alt,
  position,
  title,
  action,
}: {
  href: string;
  image: string;
  alt: string;
  position?: string;
  title: string;
  action: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-xl hover:shadow-brand-dark/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream">
        <Image
          src={image}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          style={position ? { objectPosition: position } : undefined}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <h3 className="font-serif text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-brand">
          {title}
        </h3>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand">
          {action}
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

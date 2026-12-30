import Image from "next/image";
import Link from "next/link";

/** Image-led card for a product range or category. */
export function CollectionCard({
  href,
  image,
  alt,
  title,
  description,
  eyebrow,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  className = "",
  imageClassName = "aspect-[4/3]",
  position,
}: {
  href: string;
  image: string;
  alt: string;
  title: string;
  description: string;
  eyebrow?: string;
  sizes?: string;
  className?: string;
  imageClassName?: string;
  /** CSS object-position for the crop. */
  position?: string;
}) {
  return (
    <Link
      href={href}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-xl hover:shadow-brand-dark/10 ${className}`}
    >
      <div className={`relative overflow-hidden bg-cream ${imageClassName}`}>
        <Image
          src={image}
          alt={alt}
          fill
          sizes={sizes}
          style={position ? { objectPosition: position } : undefined}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h3 className={`font-serif text-xl font-semibold text-ink ${eyebrow ? "mt-2" : ""}`}>{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand">
          View products
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

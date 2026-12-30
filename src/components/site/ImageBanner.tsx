import Image from "next/image";
import Link from "next/link";

/** Full-width photographic banner with a dark overlay for readable text. */
export function ImageBanner({
  image,
  alt,
  eyebrow,
  title,
  description,
  action,
  breadcrumb,
  preload = false,
  position,
  as: Heading = "h1",
}: {
  image: string;
  alt: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  breadcrumb?: { href: string; label: string }[];
  preload?: boolean;
  /** CSS object-position for the crop. */
  position?: string;
  as?: "h1" | "h2";
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-dark text-white [text-shadow:0_1px_16px_rgb(0_0_0/0.25)]">
      <Image
        src={image}
        alt={alt}
        fill
        preload={preload}
        sizes="100vw"
        style={position ? { objectPosition: position } : undefined}
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-brand-dark/20" aria-hidden />
      <div
        className="absolute inset-0 -z-10 bg-linear-to-r from-brand-dark/75 via-brand-dark/35 to-transparent"
        aria-hidden
      />
      <div className="container-page flex min-h-72 flex-col justify-end py-12 sm:min-h-80 sm:py-16 lg:min-h-96">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-white/70">
            {breadcrumb.map((b, i) => (
              <span key={b.href}>
                {i > 0 && <span className="mx-2 text-white/40">/</span>}
                <Link href={b.href} className="transition-colors hover:text-white">
                  {b.label}
                </Link>
              </span>
            ))}
          </nav>
        )}
        {eyebrow && (
          <p className="text-xs font-semibold tracking-[0.22em] text-accent-soft uppercase">{eyebrow}</p>
        )}
        <Heading className="mt-3 max-w-3xl font-serif text-4xl leading-[1.1] font-semibold sm:text-5xl">
          {title}
        </Heading>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{description}</p>
        )}
        {action && (
          <Link
            href={action.href}
            className="group mt-7 inline-flex w-fit items-center gap-2 border-b border-white/40 pb-1 text-sm font-semibold tracking-wide text-white transition-colors hover:border-white"
          >
            {action.label}
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}

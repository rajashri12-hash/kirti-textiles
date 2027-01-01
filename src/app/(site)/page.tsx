import Image from "next/image";
import Link from "next/link";
import { SECTIONS } from "@/lib/catalog";
import { ALL_PRODUCTS_VISUAL, CATEGORY_VISUALS, HERO_VISUAL, SECTION_VISUALS } from "@/lib/imagery";
import { CollectionCard } from "@/components/site/CollectionCard";
import { FeaturedProducts } from "@/components/site/FeaturedProducts";

const STRENGTHS = [
  {
    title: "Wholesale & bulk supply",
    text: "Supplying distributors, retailers and bulk buyers with consistent quality across every order.",
  },
  {
    title: "Institutional orders",
    text: "Towels and bedsheets for hospitals, hotels, hostels and other institutions.",
  },
  {
    title: "Custom specifications",
    text: "Share your size, GSM, weight, colour and packing needs and we will work to your requirement.",
  },
  {
    title: "Quick response on WhatsApp",
    text: "Enquire about any product directly on WhatsApp and get details on pricing and availability.",
  },
];

const HIGHLIGHTS = ["Wholesale supply", "Institutional orders", "Custom specifications"];


export default function HomePage() {
  const [towels, bedsheets] = SECTIONS;

  return (
    <>
      {/* Hero — light overlay keeps the photograph visible while text stays readable. */}
      <section className="relative isolate overflow-hidden bg-cream">
        <Image
          src={HERO_VISUAL.image}
          alt={HERO_VISUAL.alt}
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />
        <div
          className="absolute inset-0 -z-10 bg-cream/80 sm:bg-cream/0 sm:bg-linear-to-r sm:from-cream/95 sm:via-cream/75 sm:to-cream/0"
          aria-hidden
        />
        <div className="container-page flex min-h-[34rem] flex-col justify-center py-20 sm:min-h-[38rem] lg:min-h-[40rem]">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.25em] text-accent uppercase">
              <span className="h-px w-8 bg-accent" aria-hidden />
              Manufacturer &amp; Supplier
            </p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.08] font-semibold text-ink sm:text-5xl lg:text-6xl">
              Quality towels &amp; hospital bedsheets for wholesale and institutions
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">
              Kirti Textiles supplies bath towels, hand towels, jacquard and cotton towels, and
              hospital bedsheets to businesses and institutions.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className="btn-primary px-7 py-3.5 text-base shadow-sm">
                Explore Products
              </Link>
              <Link href="/enquiry" className="btn-outline bg-white/80 px-7 py-3.5 text-base backdrop-blur-sm">
                Send Your Requirement
              </Link>
            </div>
            <ul className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-6 text-sm font-medium text-ink/70">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Ranges */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Our Ranges</p>
            <h2 className="section-title">Two specialised product lines</h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {[towels, bedsheets].map((s) => {
              const visual = SECTION_VISUALS[s.id];
              return (
                <div
                  key={s.id}
                  className="group relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-2xl bg-brand-dark p-8 text-white sm:min-h-96 sm:p-10"
                >
                  <Image
                    src={visual.image}
                    alt={visual.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    style={visual.position ? { objectPosition: visual.position } : undefined}
                    className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 -z-10 bg-linear-to-t from-brand-dark/85 via-brand-dark/30 to-transparent"
                    aria-hidden
                  />
                  <h3 className="font-serif text-3xl font-semibold">{s.label}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">{s.tagline}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={s.path} className="btn-light">
                      View {s.label.toLowerCase()}
                    </Link>
                    {s.id === "hospital-bedsheets" && (
                      <Link href="/enquiry?product=Hospital%20Bedsheets" className="btn-ghost-light">
                        Request a quote
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Towel collections */}
      <section className="py-20 sm:py-24">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Towel Collections</p>
              <h2 className="section-title">Explore by category</h2>
              <p className="mt-3 text-muted">
                Every range is available in bulk, with sizes, GSM, colours and packing made to your
                requirement.
              </p>
            </div>
            <Link
              href="/towels"
              className="shrink-0 text-sm font-semibold text-brand transition-colors hover:text-brand-dark"
            >
              View all towels →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {towels.categories.map((c) => {
              const visual = CATEGORY_VISUALS[c.id] ?? SECTION_VISUALS.towels;
              return (
                <CollectionCard
                  key={c.id}
                  href={`/towels?category=${c.id}`}
                  image={visual.image}
                  alt={visual.alt}
                  title={c.label}
                  description={visual.description}
                  position={visual.position}
                />
              );
            })}
          </div>
        </div>
      </section>

      <FeaturedProducts />

      {/* Strengths */}
      <section className="border-y border-line bg-cream py-20 sm:py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Why Kirti Textiles</p>
            <h2 className="section-title">Built for business buyers</h2>
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {STRENGTHS.map((s, i) => (
              <div key={s.title} className="border-t border-ink/15 pt-6">
                <span className="font-serif text-sm font-semibold tracking-widest text-accent">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="container-page">
          <div className="relative isolate overflow-hidden rounded-2xl bg-brand-dark px-8 py-16 text-center text-white sm:px-16 sm:py-20">
            <Image
              src={ALL_PRODUCTS_VISUAL.image}
              alt=""
              fill
              sizes="(min-width: 1280px) 80rem, 100vw"
              className="-z-20 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-brand-dark/70" aria-hidden />
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Have a specific requirement?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/80">
              Tell us the product, size, GSM, quantity and delivery location. You can also attach a
              specification sheet or purchase order.
            </p>
            <Link href="/enquiry" className="btn-light mt-8 px-7 py-3.5 text-base">
              Submit Your Requirement
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

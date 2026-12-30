import Image from "next/image";
import Link from "next/link";
import { SECTIONS } from "@/lib/catalog";
import { CATEGORY_VISUALS, SECTION_VISUALS } from "@/lib/imagery";
import { TOWEL_RANGE, towelGsms, towelSizes } from "@/lib/towelRange";
import { FeaturedProducts } from "@/components/site/FeaturedProducts";

const BUYERS = [
  {
    title: "Wholesale and bulk",
    text: "Distributors and retailers get the same quality on every order, whatever the quantity.",
  },
  {
    title: "Hospitals, hotels and hostels",
    text: "Towels and bedsheets made to stand up to daily use and frequent laundering.",
  },
  {
    title: "Made to your specification",
    text: "Tell us the size, GSM, colour and packing you need and we weave to it.",
  },
];

const QUOTE_DETAILS = ["Product", "Size", "GSM", "Quantity", "Delivery location"];

/** GSM span and sizes for a towel category, taken from the towel range data. */
function categorySpecs(categoryId: string) {
  const towels = TOWEL_RANGE.filter((t) => t.category === categoryId);
  const gsms = [...new Set(towels.flatMap(towelGsms))].sort((a, b) => a - b);
  const sizes = [...new Set(towels.flatMap(towelSizes))];
  const gsm = !gsms.length
    ? ""
    : gsms.length === 1
      ? `${gsms[0]} GSM`
      : `${gsms[0]} to ${gsms[gsms.length - 1]} GSM`;
  const size = !sizes.length
    ? ""
    : sizes.length <= 2
      ? `${sizes.join(", ")} in`
      : `${sizes.length} sizes`;
  return { gsm, size };
}

export default function HomePage() {
  const [towels, bedsheets] = SECTIONS;
  const heroPhoto = CATEGORY_VISUALS["bath-towels"];
  const bedsheetPhoto = SECTION_VISUALS["hospital-bedsheets"];

  return (
    <div className="home bg-white">
      {/* Hero */}
      <section className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <h1 className="home-heading text-[2.6rem] sm:text-6xl xl:text-[4.25rem]">
            Towels and hospital bedsheets, made to order.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-slate sm:text-xl">
            Kirti Textiles manufactures bath, hand, jacquard and cotton towels and hospital
            bedsheets for wholesalers, hotels and hospitals.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/products" className="home-btn home-btn-solid">
              Browse products
            </Link>
            <Link href="/enquiry" className="home-btn home-btn-line">
              Send your requirement
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-starch lg:aspect-[5/5.4]">
          <Image
            src={heroPhoto.image}
            alt={heroPhoto.alt}
            fill
            preload
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Who we supply */}
      <section className="border-y border-rule">
        <div className="container-page grid gap-8 py-10 sm:grid-cols-3 sm:gap-10 sm:py-12">
          {BUYERS.map((b) => (
            <div key={b.title}>
              <h2 className="text-lg font-semibold">{b.title}</h2>
              <p className="mt-1.5 leading-relaxed text-slate">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Towel range */}
      <section className="container-page grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="home-heading text-4xl sm:text-5xl">Towels</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-slate">
            Every category is available in bulk. Sizes are in inches.
          </p>
          <Link href="/towels" className="home-btn home-btn-line mt-6">
            See the full towel range
          </Link>
        </div>
        <ul className="border-t border-rule">
          {towels.categories.map((c) => {
            const visual = CATEGORY_VISUALS[c.id] ?? SECTION_VISUALS.towels;
            const { gsm, size } = categorySpecs(c.id);
            return (
              <li key={c.id} className="border-b border-rule">
                <Link
                  href={`/towels?category=${c.id}`}
                  className="home-row group flex items-center gap-4 py-4 transition-colors sm:gap-6 sm:hover:bg-starch sm:px-3"
                >
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-starch sm:h-20 sm:w-24">
                    <Image
                      src={visual.image}
                      alt=""
                      fill
                      sizes="96px"
                      style={visual.position ? { objectPosition: visual.position } : undefined}
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xl font-semibold sm:text-2xl">{c.label}</span>
                    <span className="mt-0.5 block text-[0.95rem] text-slate xl:hidden">
                      {[gsm, size].filter(Boolean).join(", ") || "Details on enquiry"}
                    </span>
                  </span>
                  <span className="hidden w-40 text-slate xl:block">
                    {gsm || (size ? "GSM on enquiry" : "Details on enquiry")}
                  </span>
                  <span className="hidden w-32 text-right text-slate xl:block">{size}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Hospital bedsheets */}
      <section className="bg-starch">
        <div className="container-page grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-white">
            <Image
              src={bedsheetPhoto.image}
              alt={bedsheetPhoto.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              style={bedsheetPhoto.position ? { objectPosition: bedsheetPhoto.position } : undefined}
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="home-heading text-4xl sm:text-5xl">{bedsheets.label}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-slate">{bedsheets.tagline}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={bedsheets.path} className="home-btn home-btn-solid">
                View bedsheets
              </Link>
              <Link href="/enquiry?product=Hospital%20Bedsheets" className="home-btn home-btn-line">
                Request a quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="pt-16 font-sans text-base empty:hidden sm:pt-24">
        <FeaturedProducts />
      </div>

      {/* Quote */}
      <section className="bg-indigo text-white">
        <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="home-heading text-4xl sm:text-5xl">Get a quote</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">
              Send us these five details and we will reply with price and availability. You can
              attach a specification sheet or purchase order.
            </p>
            <Link
              href="/enquiry"
              className="home-btn mt-8 bg-white text-indigo hover:bg-starch [--home-focus:#fff]"
            >
              Send your requirement
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 text-lg sm:text-xl">
            {QUOTE_DETAILS.map((d) => (
              <li key={d} className="border-t border-white/20 py-4 font-medium last:col-span-2">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

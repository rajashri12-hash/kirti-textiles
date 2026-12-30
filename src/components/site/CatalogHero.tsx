"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SECTIONS, type SectionId } from "@/lib/catalog";
import { CATEGORY_VISUALS, SECTION_VISUALS, type Visual } from "@/lib/imagery";
import { ImageBanner } from "./ImageBanner";

interface HeroProps {
  eyebrow: string;
  title: string;
  description: string;
  section?: SectionId;
  visual: Visual;
}

/** Banner for a catalogue page. Switches to the category's banner when ?category= is set. */
export function CatalogHero(props: HeroProps) {
  const params = useSearchParams();
  const categoryId = params.get("category") ?? "";
  const sections = props.section ? SECTIONS.filter((s) => s.id === props.section) : SECTIONS;
  const owner = sections.find((s) => s.categories.some((c) => c.id === categoryId));
  const category = owner?.categories.find((c) => c.id === categoryId);
  const visual = category ? CATEGORY_VISUALS[category.id] : undefined;

  if (!owner || !category) return <CatalogHeroBase {...props} />;

  return (
    <ImageBanner
      preload
      image={visual?.image ?? props.visual.image}
      alt={visual?.alt ?? props.visual.alt}
      position={visual ? visual.position : props.visual.position}
      eyebrow={owner.label}
      title={category.label}
      description={visual?.description ?? props.description}
      action={{ href: "#products", label: "View Products" }}
      breadcrumb={[
        { href: "/", label: "Home" },
        { href: owner.path, label: owner.label },
      ]}
    />
  );
}

/** The section banner without the category override; also the Suspense fallback. */
export function CatalogHeroBase({ eyebrow, title, description, visual }: HeroProps) {
  return (
    <ImageBanner
      preload
      image={visual.image}
      alt={visual.alt}
      position={visual.position}
      eyebrow={eyebrow}
      title={title}
      description={description}
      action={{ href: "#products", label: "View Products" }}
    />
  );
}

/** Image tiles linking to each category of a section, highlighting the active one. */
export function CategoryTiles({ section }: { section: SectionId }) {
  const params = useSearchParams();
  return <CategoryTileList section={section} active={params.get("category") ?? ""} />;
}

export function CategoryTileList({ section, active }: { section: SectionId; active: string }) {
  const s = SECTIONS.find((x) => x.id === section);
  if (!s || s.categories.length === 0) return null;

  return (
    <nav aria-label={`${s.label} categories`} className="border-b border-line bg-cream">
      <div className="container-page py-6">
        <ul className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-5">
          <li className="snap-start">
            <Tile href={s.path} label={`All ${s.label}`} image={SECTION_VISUALS[s.id]?.image} active={!active} />
          </li>
          {s.categories.map((c) => (
            <li key={c.id} className="snap-start">
              <Tile
                href={`${s.path}?category=${c.id}`}
                label={c.label}
                image={CATEGORY_VISUALS[c.id]?.image}
                active={active === c.id}
              />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function Tile({ href, label, image, active }: { href: string; label: string; image?: string; active: boolean }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`group flex h-full w-44 items-center gap-3 rounded-xl border bg-white p-2 pr-4 text-sm font-medium transition-all duration-200 sm:w-auto ${
        active
          ? "border-brand text-brand shadow-sm ring-1 ring-brand"
          : "border-line text-ink hover:border-brand/40 hover:shadow-sm"
      }`}
    >
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-brand-soft">
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes="44px"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        )}
      </span>
      <span className="leading-snug">{label}</span>
    </Link>
  );
}

import { Suspense } from "react";
import type { SectionId } from "@/lib/catalog";
import { ALL_PRODUCTS_VISUAL, SECTION_VISUALS } from "@/lib/imagery";
import { CatalogHero, CatalogHeroBase, CategoryTileList, CategoryTiles } from "./CatalogHero";
import { ProductCatalog } from "./ProductCatalog";
import { TowelRange, TowelRangeList } from "./TowelRange";

export function CatalogPage({
  eyebrow,
  title,
  description,
  section,
}: {
  eyebrow: string;
  title: string;
  description: string;
  section?: SectionId;
}) {
  const visual = (section && SECTION_VISUALS[section]) || ALL_PRODUCTS_VISUAL;
  const hero = { eyebrow, title, description, section, visual };

  return (
    <>
      {/* The banner reads ?category=, so it renders inside Suspense with the section banner as fallback. */}
      <Suspense fallback={<CatalogHeroBase {...hero} />}>
        <CatalogHero {...hero} />
      </Suspense>
      {section && (
        <Suspense fallback={<CategoryTileList section={section} active="" />}>
          <CategoryTiles section={section} />
        </Suspense>
      )}
      <div id="products" className="container-page scroll-mt-24 py-10 sm:py-14">
        {section === "towels" ? (
          // Towel range from lib/towelRange.ts, then any towels added in the admin panel.
          <Suspense fallback={<TowelRangeList category="" />}>
            <TowelRange />
            <ProductCatalog section={section} optional title="More towels" />
          </Suspense>
        ) : (
          <Suspense fallback={<div className="h-96" />}>
            <ProductCatalog section={section} />
          </Suspense>
        )}
      </div>
    </>
  );
}

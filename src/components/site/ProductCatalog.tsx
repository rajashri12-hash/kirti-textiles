"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SECTIONS, STOCK_STATUSES, getSection, type SectionId } from "@/lib/catalog";
import { getActiveProducts } from "@/lib/catalogCache";
import type { Product } from "@/lib/types";
import { CloseIcon, FilterIcon, SearchIcon } from "@/components/icons";
import { ProductCard } from "./ProductCard";

type SortKey = "newest" | "name" | "gsm-asc" | "gsm-desc";

interface Filters {
  q: string;
  sections: string[];
  categories: string[];
  sizes: string[];
  materials: string[];
  colours: string[];
  stock: string[];
  gsmMin: string;
  gsmMax: string;
  weightMin: string;
  weightMax: string;
}

const EMPTY: Filters = {
  q: "",
  sections: [],
  categories: [],
  sizes: [],
  materials: [],
  colours: [],
  stock: [],
  gsmMin: "",
  gsmMax: "",
  weightMin: "",
  weightMax: "",
};

/** Reads ?category= and ?q= and remounts the catalogue when they change. */
/**
 * `optional`: render nothing while loading, on error, or when the section has
 * no products; otherwise show the catalogue under `title`.
 */
export function ProductCatalog({
  section,
  optional,
  title,
}: {
  section?: SectionId;
  optional?: boolean;
  title?: string;
}) {
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  return (
    <Catalog
      key={`${category}|${q}`}
      section={section}
      optional={optional}
      title={title}
      initial={{ ...EMPTY, q, categories: category ? [category] : [] }}
    />
  );
}

function distinct(values: string[]): string[] {
  const seen = new Map<string, string>();
  for (const v of values) {
    const t = v.trim();
    if (t && !seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function inRange(value: number | null, min: string, max: string): boolean {
  if (!min && !max) return true;
  if (value == null) return false;
  if (min && value < Number(min)) return false;
  if (max && value > Number(max)) return false;
  return true;
}

function matchesAny(selected: string[], values: string[]): boolean {
  if (!selected.length) return true;
  const lower = values.map((v) => v.trim().toLowerCase());
  return selected.some((s) => lower.includes(s.toLowerCase()));
}

function Catalog({
  section,
  initial,
  optional,
  title,
}: {
  section?: SectionId;
  initial: Filters;
  optional?: boolean;
  title?: string;
}) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<Filters>(initial);
  const [sort, setSort] = useState<SortKey>("newest");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    getActiveProducts()
      .then(setProducts)
      .catch((err) => {
        console.error(err);
        setError("We couldn't load products right now. Please refresh the page.");
      });
  }, []);

  // Products in scope for this page (before filters), used to build filter options.
  const scoped = useMemo(
    () => (products ?? []).filter((p) => !section || p.section === section),
    [products, section],
  );

  const options = useMemo(() => {
    const sectionIds = section ? [section] : SECTIONS.map((s) => s.id);
    const categories = SECTIONS.filter((s) => sectionIds.includes(s.id)).flatMap((s) => s.categories);
    return {
      categories,
      sizes: distinct(scoped.flatMap((p) => p.sizes)),
      materials: distinct(scoped.map((p) => p.material)),
      colours: distinct(scoped.flatMap((p) => p.colours)),
      stock: STOCK_STATUSES.filter((s) => scoped.some((p) => p.stockStatus === s.id)),
      hasGsm: scoped.some((p) => p.gsm != null),
      hasWeight: scoped.some((p) => p.weightGrams != null),
    };
  }, [scoped, section]);

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const list = scoped.filter((p) => {
      if (q) {
        const haystack = [
          p.name,
          p.shortDescription,
          p.description,
          p.material,
          ...p.colours,
          ...p.sizes,
          ...p.categories.map((c) => options.categories.find((o) => o.id === c)?.label ?? c),
          getSection(p.section)?.label ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
      }
      if (filters.sections.length && !filters.sections.includes(p.section)) return false;
      if (filters.categories.length && !filters.categories.some((c) => p.categories.includes(c)))
        return false;
      if (!matchesAny(filters.sizes, p.sizes)) return false;
      if (!matchesAny(filters.materials, [p.material])) return false;
      if (!matchesAny(filters.colours, p.colours)) return false;
      if (filters.stock.length && !filters.stock.includes(p.stockStatus)) return false;
      if (!inRange(p.gsm, filters.gsmMin, filters.gsmMax)) return false;
      if (!inRange(p.weightGrams, filters.weightMin, filters.weightMax)) return false;
      return true;
    });
    const byGsm = (a: Product, b: Product, dir: 1 | -1) => {
      if (a.gsm == null) return 1;
      if (b.gsm == null) return -1;
      return (a.gsm - b.gsm) * dir;
    };
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "gsm-asc") list.sort((a, b) => byGsm(a, b, 1));
    if (sort === "gsm-desc") list.sort((a, b) => byGsm(a, b, -1));
    return list;
  }, [scoped, filters, sort, options.categories]);

  const toggle = (key: keyof Filters, value: string) =>
    setFilters((f) => {
      const list = f[key] as string[];
      return { ...f, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] };
    });

  const set = (key: keyof Filters, value: string) => setFilters((f) => ({ ...f, [key]: value }));

  const activeCount =
    filters.sections.length +
    filters.categories.length +
    filters.sizes.length +
    filters.materials.length +
    filters.colours.length +
    filters.stock.length +
    [filters.gsmMin, filters.gsmMax, filters.weightMin, filters.weightMax].filter(Boolean).length;

  const filterPanel = (
    <div className="space-y-6">
      {!section && (
        <FilterGroup title="Product Range">
          {SECTIONS.map((s) => (
            <Check
              key={s.id}
              label={s.label}
              checked={filters.sections.includes(s.id)}
              onChange={() => toggle("sections", s.id)}
            />
          ))}
        </FilterGroup>
      )}
      {options.categories.length > 0 && (
        <FilterGroup title="Category">
          {options.categories.map((c) => (
            <Check
              key={c.id}
              label={c.label}
              checked={filters.categories.includes(c.id)}
              onChange={() => toggle("categories", c.id)}
            />
          ))}
        </FilterGroup>
      )}
      {options.sizes.length > 0 && (
        <FilterGroup title="Size">
          {options.sizes.map((v) => (
            <Check key={v} label={v} checked={filters.sizes.includes(v)} onChange={() => toggle("sizes", v)} />
          ))}
        </FilterGroup>
      )}
      {options.hasWeight && (
        <FilterGroup title="Weight (g)">
          <Range
            min={filters.weightMin}
            max={filters.weightMax}
            onMin={(v) => set("weightMin", v)}
            onMax={(v) => set("weightMax", v)}
          />
        </FilterGroup>
      )}
      {options.hasGsm && (
        <FilterGroup title="GSM">
          <Range
            min={filters.gsmMin}
            max={filters.gsmMax}
            onMin={(v) => set("gsmMin", v)}
            onMax={(v) => set("gsmMax", v)}
          />
        </FilterGroup>
      )}
      {options.materials.length > 0 && (
        <FilterGroup title="Material">
          {options.materials.map((v) => (
            <Check
              key={v}
              label={v}
              checked={filters.materials.includes(v)}
              onChange={() => toggle("materials", v)}
            />
          ))}
        </FilterGroup>
      )}
      {options.colours.length > 0 && (
        <FilterGroup title="Colour">
          {options.colours.map((v) => (
            <Check key={v} label={v} checked={filters.colours.includes(v)} onChange={() => toggle("colours", v)} />
          ))}
        </FilterGroup>
      )}
      {options.stock.length > 0 && (
        <FilterGroup title="Availability">
          {options.stock.map((s) => (
            <Check
              key={s.id}
              label={s.label}
              checked={filters.stock.includes(s.id)}
              onChange={() => toggle("stock", s.id)}
            />
          ))}
        </FilterGroup>
      )}
      {activeCount > 0 && (
        <button
          type="button"
          className="text-sm font-semibold text-brand hover:underline"
          onClick={() => setFilters({ ...EMPTY, q: filters.q })}
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  if (optional && (error || products === null || scoped.length === 0)) return null;

  const catalog = (
    <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
      {/* Desktop filters */}
      <aside className="hidden lg:block">{filterPanel}</aside>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-semibold">Filters</p>
              <button type="button" onClick={() => setShowFilters(false)} aria-label="Close filters">
                <CloseIcon />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanel}</div>
            <div className="border-t border-line p-4">
              <button type="button" className="btn-primary w-full" onClick={() => setShowFilters(false)}>
                Show {results.length} product{results.length === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" width={18} height={18} />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => set("q", e.target.value)}
              placeholder="Search by name, material, size, colour…"
              className="input py-2.5 pl-10"
            />
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              className="btn-outline flex-1 lg:hidden"
              onClick={() => setShowFilters(true)}
            >
              <FilterIcon width={16} height={16} />
              Filters{activeCount ? ` (${activeCount})` : ""}
            </button>
            <label className="flex-1 sm:flex-none">
              <span className="sr-only">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="input py-2.5"
              >
                <option value="newest">Newest first</option>
                <option value="name">Name A–Z</option>
                {options.hasGsm && <option value="gsm-asc">GSM: low to high</option>}
                {options.hasGsm && <option value="gsm-desc">GSM: high to low</option>}
              </select>
            </label>
          </div>
        </div>

        {error ? (
          <p className="mt-10 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</p>
        ) : products === null ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-xl border border-line">
                <div className="aspect-square bg-cream" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-1/3 rounded bg-line" />
                  <div className="h-4 w-2/3 rounded bg-line" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="mt-5 text-sm text-muted">
              {results.length} product{results.length === 1 ? "" : "s"}
              {activeCount || filters.q ? " match your selection" : ""}
            </p>
            {results.length ? (
              <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <EmptyState hasProducts={scoped.length > 0} />
            )}
          </>
        )}
      </div>
    </div>
  );

  if (!title) return catalog;
  return (
    <section className="mt-16 border-t border-line pt-12">
      <h2 className="mb-6 font-serif text-2xl font-semibold text-ink sm:text-3xl">{title}</h2>
      {catalog}
    </section>
  );
}

function EmptyState({ hasProducts }: { hasProducts: boolean }) {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-line bg-cream px-6 py-16 text-center">
      <p className="font-serif text-xl font-semibold text-ink">
        {hasProducts ? "No products match these filters" : "Products are being added"}
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        {hasProducts
          ? "Try removing a filter or searching with a different word."
          : "Our catalogue for this range is being updated. Tell us what you need and we'll get back to you."}
      </p>
      <Link href="/enquiry" className="btn-primary mt-6">
        Send your requirement
      </Link>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold tracking-wider text-ink uppercase">{title}</legend>
      <div className="max-h-60 space-y-2 overflow-y-auto">{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted hover:text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-line accent-brand"
      />
      {label}
    </label>
  );
}

function Range({
  min,
  max,
  onMin,
  onMax,
}: {
  min: string;
  max: string;
  onMin: (v: string) => void;
  onMax: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={min}
        onChange={(e) => onMin(e.target.value)}
        placeholder="Min"
        className="input"
        aria-label="Minimum"
      />
      <span className="text-muted">–</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={max}
        onChange={(e) => onMax(e.target.value)}
        placeholder="Max"
        className="input"
        aria-label="Maximum"
      />
    </div>
  );
}

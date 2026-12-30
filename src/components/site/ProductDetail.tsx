"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { categoryLabel, getSection, stockLabel } from "@/lib/catalog";
import { getActiveProducts } from "@/lib/catalogCache";
import { fetchActiveProductBySlug } from "@/lib/products";
import type { Product } from "@/lib/types";
import { productEnquiryMessage, whatsappLink } from "@/lib/whatsapp";
import { ChevronRightIcon, ImageIcon, WhatsAppIcon } from "@/components/icons";
import { useSettings } from "./SettingsProvider";
import { StockBadge } from "./StockBadge";
import { ProductCard } from "./ProductCard";

type State = { status: "loading" } | { status: "missing" } | { status: "error" } | { status: "ready"; product: Product };

export function ProductDetail({ slug }: { slug: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchActiveProductBySlug(slug)
      .then((product) => {
        if (cancelled) return;
        setState(product ? { status: "ready", product } : { status: "missing" });
        if (product) document.title = `${product.name} | Kirti Textiles`;
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.status === "loading") return <ProductDetailSkeleton />;
  if (state.status !== "ready") {
    return (
      <div className="py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold">
          {state.status === "missing" ? "Product not found" : "Something went wrong"}
        </h1>
        <p className="mt-3 text-muted">
          {state.status === "missing"
            ? "This product may have been removed or is no longer available."
            : "We couldn't load this product. Please refresh the page."}
        </p>
        <Link href="/products" className="btn-primary mt-8">
          Browse all products
        </Link>
      </div>
    );
  }
  return <ProductView product={state.product} />;
}

function ProductView({ product }: { product: Product }) {
  const { whatsappNumber } = useSettings();
  const [activeImage, setActiveImage] = useState(0);
  const [tab, setTab] = useState<"info" | "description">("info");
  const section = getSection(product.section);
  const image = product.images[activeImage] ?? product.images[0];

  const infoRows: [string, string][] = [
    ["Product Range", section?.label ?? ""],
    ["Category", product.categories.map(categoryLabel).join(", ")],
    ["Size", product.sizes.join(", ")],
    ["Weight", product.weightGrams != null ? `${product.weightGrams} g` : ""],
    ["GSM", product.gsm != null ? String(product.gsm) : ""],
    ["Material", product.material],
    ["Colours", product.colours.join(", ")],
    ["Stock Status", stockLabel(product.stockStatus)],
    ["MOQ", product.moq],
    ...product.specs.map((s): [string, string] => [s.label, s.value]),
  ];
  const rows = infoRows.filter(([, v]) => v.trim() !== "");

  const highlights = [
    product.gsm != null && { label: "GSM", value: String(product.gsm) },
    product.weightGrams != null && { label: "Weight", value: `${product.weightGrams} g` },
    product.material && { label: "Material", value: product.material },
    product.moq && { label: "MOQ", value: product.moq },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <nav className="flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRightIcon width={14} height={14} />
        {section && (
          <>
            <Link href={section.path} className="hover:text-ink">{section.label}</Link>
            <ChevronRightIcon width={14} height={14} />
          </>
        )}
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-lg border border-line bg-cream">
            {image ? (
              <Image
                src={image.url}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-line">
                <ImageIcon width={64} height={64} />
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img.path || img.url}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`relative aspect-square overflow-hidden rounded-md border-2 bg-cream ${
                    i === activeImage ? "border-brand" : "border-transparent hover:border-line"
                  }`}
                  aria-label={`Show image ${i + 1}`}
                >
                  <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        <div>
          <p className="eyebrow">
            {product.categories.map(categoryLabel).join(" · ") || section?.label}
          </p>
          <h1 className="mt-2 font-serif text-3xl leading-tight font-semibold text-ink sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-4">
            <StockBadge status={product.stockStatus} />
          </div>
          {product.shortDescription && (
            <p className="mt-5 leading-relaxed text-muted">{product.shortDescription}</p>
          )}

          {highlights.length > 0 && (
            <dl className="mt-6 grid grid-cols-2 gap-3">
              {highlights.map((h) => (
                <div key={h.label} className="rounded-md border border-line bg-cream px-4 py-3">
                  <dt className="text-xs tracking-wide text-muted uppercase">{h.label}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{h.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {product.sizes.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-ink">Available sizes</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <span key={s} className="rounded-md border border-line px-3 py-1.5 text-sm text-ink">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {product.colours.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-medium text-ink">Colours</p>
              <p className="mt-1 text-sm text-muted">{product.colours.join(", ")}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappLink(whatsappNumber, productEnquiryMessage(product, `/products/${product.slug}`))}
              // Swap in the absolute page URL at click time (unknown during prerender).
              onClick={(e) => {
                e.currentTarget.href = whatsappLink(
                  whatsappNumber,
                  productEnquiryMessage(product, window.location.href),
                );
              }}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp py-3 text-base"
            >
              <WhatsAppIcon />
              Enquire About This Product
            </a>
            <Link
              href={`/enquiry?product=${encodeURIComponent(product.name)}`}
              className="btn-outline py-3 text-base"
            >
              Send Custom Requirement
            </Link>
          </div>
          <p className="mt-3 text-xs text-muted">
            Bulk, wholesale and institutional orders welcome. Pricing shared on enquiry.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <section className="mt-14">
        <div className="flex gap-6 border-b border-line" role="tablist">
          <TabButton active={tab === "info"} onClick={() => setTab("info")}>
            Additional Information
          </TabButton>
          {product.description && (
            <TabButton active={tab === "description"} onClick={() => setTab("description")}>
              Description
            </TabButton>
          )}
        </div>
        <div className="py-8" role="tabpanel">
          {tab === "info" ? (
            <table className="w-full max-w-3xl overflow-hidden rounded-lg border border-line text-sm">
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label} className="border-b border-line last:border-0">
                    <th scope="row" className="w-1/3 bg-cream px-4 py-3 text-left font-semibold text-ink sm:w-1/4">
                      {label}
                    </th>
                    <td className="px-4 py-3 text-muted">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="max-w-3xl leading-relaxed whitespace-pre-line text-muted">
              {product.description}
            </div>
          )}
        </div>
      </section>

      <RelatedProducts product={product} />
    </>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
        active ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function RelatedProducts({ product }: { product: Product }) {
  const [related, setRelated] = useState<Product[]>([]);

  useEffect(() => {
    getActiveProducts()
      .then((all) => {
        const others = all.filter((p) => p.id !== product.id && p.section === product.section);
        const score = (p: Product) => p.categories.filter((c) => product.categories.includes(c)).length;
        setRelated(others.sort((a, b) => score(b) - score(a)).slice(0, 4));
      })
      .catch(() => setRelated([]));
  }, [product]);

  if (!related.length) return null;
  return (
    <section className="mt-4 border-t border-line pt-12">
      <h2 className="font-serif text-2xl font-semibold">Related products</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-48 rounded bg-line" />
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-square rounded-lg bg-cream" />
        <div className="space-y-4">
          <div className="h-3 w-24 rounded bg-line" />
          <div className="h-9 w-3/4 rounded bg-line" />
          <div className="h-4 w-full rounded bg-line" />
          <div className="h-4 w-5/6 rounded bg-line" />
          <div className="h-12 w-64 rounded bg-line" />
        </div>
      </div>
    </div>
  );
}

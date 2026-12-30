"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { categoryLabel } from "@/lib/catalog";
import {
  TOWEL_RANGE,
  towelCodeRange,
  towelDescription,
  towelGsms,
  towelImage,
  towelSizes,
  type TowelProduct,
  type TowelVariant,
} from "@/lib/towelRange";
import { towelEnquiryMessage, whatsappLink } from "@/lib/whatsapp";
import { ChevronRightIcon, WhatsAppIcon } from "@/components/icons";
import { useSettings } from "./SettingsProvider";
import { TowelCard } from "./TowelRange";

const fits = (v: TowelVariant, size: string | null, gsm: number | null) =>
  (size == null || v.size === size) && (gsm == null || v.gsm === gsm);

export function TowelDetail({ product }: { product: TowelProduct }) {
  const { whatsappNumber } = useSettings();
  const sizes = towelSizes(product);
  const gsms = towelGsms(product);
  const img = towelImage(product);
  const category = categoryLabel(product.category);
  const categoryHref = `/towels?category=${product.category}`;

  // Pre-select the first option, as in the reference design.
  const [size, setSize] = useState<string | null>(product.variants[0].size);
  const [gsm, setGsm] = useState<number | null>(product.variants[0].gsm);

  const matches = product.variants.filter((v) => fits(v, size, gsm));
  const selected = matches.length === 1 ? matches[0] : null;

  // Choosing an option that doesn't exist with the other selection clears the other one.
  const pickSize = (s: string) => {
    const next = s === size ? null : s;
    setSize(next);
    if (next && !product.variants.some((v) => fits(v, next, gsm))) setGsm(null);
  };
  const pickGsm = (g: number) => {
    const next = g === gsm ? null : g;
    setGsm(next);
    if (next != null && !product.variants.some((v) => fits(v, size, next))) setSize(null);
  };

  // Only rows that apply to this towel (see UI.png); the code follows the selection.
  const details = [
    {
      label: "Product Code",
      value: selected ? selected.code : product.variants.length === 1 ? product.variants[0].code : towelCodeRange(product),
    },
    { label: "Category", value: category },
    // Only filled where the TXT file states them; otherwise the row is left out.
    product.material && { label: "Material", value: product.material },
    product.weave && { label: "Weaving Type", value: product.weave },
    product.design && { label: "Design", value: product.design },
    { label: "Pricing & MOQ", value: "Shared on enquiry" },
  ].filter((d): d is { label: string; value: string } => !!d);
  const related = TOWEL_RANGE.filter((p) => p.category === product.category && p.id !== product.id);

  return (
    <>
      <nav className="flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRightIcon width={14} height={14} />
        <Link href="/towels" className="hover:text-ink">Towels</Link>
        <ChevronRightIcon width={14} height={14} />
        <Link href={categoryHref} className="hover:text-ink">{category}</Link>
        <ChevronRightIcon width={14} height={14} />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[5fr_7fr] lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-cream lg:sticky lg:top-24 lg:aspect-[4/5]">
          <Image
            src={img.src}
            alt={img.alt}
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
            style={img.position ? { objectPosition: img.position } : undefined}
          />
        </div>

        <article className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-serif text-3xl leading-tight font-semibold text-ink sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-muted">{towelDescription(product, category)}</p>

          <hr className="my-7 border-line" />

          <h2 className="text-xl font-semibold text-ink">Specifications</h2>
          <div className="mt-4 space-y-3">
            <OptionBox
              title="Available Sizes"
              note="inches"
              empty="Shared on enquiry"
              options={sizes.map((s) => ({
                key: s,
                label: s,
                active: s === size,
                available: product.variants.some((v) => fits(v, s, gsm)),
                onClick: () => pickSize(s),
              }))}
            />
            <OptionBox
              title="Available GSM"
              empty="Shared on enquiry"
              options={gsms.map((g) => ({
                key: String(g),
                label: `${g} GSM`,
                active: g === gsm,
                available: product.variants.some((v) => fits(v, size, g)),
                onClick: () => pickGsm(g),
              }))}
            />
            <SpecBox title="Colour Availability">
              {product.colours?.length ? (
                product.colours.map((c) => (
                  <span key={c} className="rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium text-ink">
                    {c}
                  </span>
                ))
              ) : (
                <EnquiryChip>Shared on enquiry</EnquiryChip>
              )}
            </SpecBox>
          </div>

          <hr className="my-7 border-line" />

          <h2 className="text-xl font-semibold text-ink">Additional Information</h2>
          <dl className="mt-4 divide-y divide-line rounded-xl border border-line px-5">
            {details.map((d) => (
              <div key={d.label} className="flex items-center justify-between gap-4 py-4">
                <dt className="font-semibold text-ink">{d.label}</dt>
                <dd className="text-right text-muted">{d.value}</dd>
              </div>
            ))}
          </dl>

          <a
            href={whatsappLink(whatsappNumber, towelEnquiryMessage(product, `/towels/${product.id}`, selected))}
            // Swap in the absolute page URL at click time (unknown during prerender).
            onClick={(e) => {
              e.currentTarget.href = whatsappLink(
                whatsappNumber,
                towelEnquiryMessage(product, window.location.href, selected),
              );
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-7 w-full rounded-full py-3.5 text-base"
          >
            <WhatsAppIcon />
            Enquire on WhatsApp
          </a>
        </article>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-12">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold">More {category}</h2>
            <Link href={categoryHref} className="text-sm font-semibold text-brand hover:text-brand-dark">
              View all →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((p) => (
              <TowelCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

interface Option {
  key: string;
  label: string;
  active: boolean;
  available: boolean;
  onClick: () => void;
}

function OptionBox({ title, note, empty, options }: { title: string; note?: string; empty: string; options: Option[] }) {
  return (
    <SpecBox title={title} note={options.length > 0 ? note : undefined}>
        {options.length === 0 && <EnquiryChip>{empty}</EnquiryChip>}
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={o.onClick}
            aria-pressed={o.active}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium tracking-wide transition-colors ${
              o.active
                ? "border-whatsapp bg-whatsapp/10 text-whatsapp-dark ring-1 ring-whatsapp"
                : o.available
                  ? "border-line bg-white text-ink hover:border-brand/40"
                  : "border-line bg-white text-muted/60 hover:text-muted"
            }`}
          >
            {o.label}
          </button>
        ))}
    </SpecBox>
  );
}

/** One grey box in the Specifications section (see UI.png). */
function SpecBox({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-cream px-5 py-4">
      <p className="font-semibold text-ink">
        {title}
        {note && <span className="ml-1.5 text-sm font-normal text-muted">({note})</span>}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function EnquiryChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-dashed border-line bg-white px-4 py-1.5 text-sm text-muted">
      {children}
    </span>
  );
}

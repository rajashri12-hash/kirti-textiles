// Towel product data shown on the Towels pages. Kept separate from the UI
// components so it can be updated without touching any page code.
//
// Source of truth: "towels information.txt". Names, codes, sizes and GSM
// values are copied exactly from it. Optional fields (material, design,
// weave, colours) are filled ONLY where the file states them; anything the
// file does not give is left out and shown as "Shared on enquiry".
// Use `null` for a GSM or size the file marks as not confirmed / not specified.

import { CATEGORY_VISUALS, SECTION_VISUALS } from "./imagery";

export interface TowelVariant {
  code: string;
  gsm: number | null;
  /** Size in inches, e.g. "30 × 60". */
  size: string | null;
}

export interface TowelProduct {
  /** URL slug: /towels/<id>. */
  id: string;
  /** Product name as written in the file. */
  name: string;
  /** Category id from catalog.ts. */
  category: string;
  variants: TowelVariant[];
  material?: string;
  /** Design / pattern, from the file's sub-headings, e.g. "Flower Border". */
  design?: string;
  /** Weaving type, e.g. "Handloom", "Jacquard". */
  weave?: string;
  colours?: string[];
  /** Optional hand-written description; otherwise one is built from the data. */
  description?: string;
  /**
   * Photo for this product, e.g. "/images/towels/polo-bath-towel.jpg" (put the
   * file in public/images/towels). Without one, the category photo is used.
   */
  image?: string;
}

const v = (code: string, gsm: number | null, size: string | null): TowelVariant => ({ code, gsm, size });

export const TOWEL_RANGE: TowelProduct[] = [
  // ── 1. Bath Towels ────────────────────────────────────────────────
  {
    id: "polo-bath-towel",
    name: "Polo Bath Towel",
    category: "bath-towels",
    variants: [v("BT001", 425, "30 × 60"), v("BT002", 400, null)],
  },
  {
    id: "saffron-premium-plain-dyed-bath",
    name: "Saffron Premium Plain Dyed",
    category: "bath-towels",
    design: "Plain Dyed",
    variants: [v("BT003", 500, "30 × 60")],
  },
  {
    id: "saffron-different-border",
    name: "Saffron Different Border",
    category: "bath-towels",
    design: "Different Border",
    variants: [
      v("BT004", 600, "30 × 60"),
      v("BT005", 500, "36 × 72"),
      v("BT006", 600, "36 × 72"),
      v("BT007", 650, "36 × 72"),
      v("BT008", 700, "36 × 72"),
    ],
  },
  {
    id: "saffron-flower-border",
    name: "Saffron Flower Border",
    category: "bath-towels",
    design: "Flower Border",
    variants: [v("BT009", 425, "30 × 60")],
  },
  {
    id: "easy-dry-one-side-inside",
    name: "Easy Dry One Side Inside",
    category: "bath-towels",
    design: "One Side Inside",
    variants: [v("BT010", 425, "30 × 60"), v("BT011", 500, "30 × 60"), v("BT012", 550, "36 × 72")],
  },

  // ── 2. Hand Towels ────────────────────────────────────────────────
  {
    id: "saffron-premium-plain-dyed-hand",
    name: "Saffron Premium Plain Dyed",
    category: "hand-towels",
    design: "Plain Dyed",
    variants: [
      v("HT001", 70, "14 × 21"),
      v("HT002", 100, "16 × 24"),
      v("HT003", null, "18 × 27"),
      v("HT004", null, "10 × 10"),
    ],
  },
  {
    id: "marble-dulex-hand",
    name: "Marble Dulex",
    category: "hand-towels",
    design: "Flower Pattern",
    variants: [v("HT005", 60, "14 × 21"), v("HT006", 80, "16 × 24"), v("HT007", 100, "18 × 27")],
  },

  // ── 3. Jacquard Towels ────────────────────────────────────────────
  {
    id: "dollar-towel",
    name: "Dollar Towel",
    category: "jacquard-towels",
    weave: "Jacquard",
    variants: [v("JT001", 425, "30 × 60")],
  },
  {
    id: "embroidery-towel",
    name: "Embroidery Towel",
    category: "jacquard-towels",
    weave: "Jacquard",
    design: "Embroidery",
    variants: [v("JT002", 425, "30 × 60")],
  },
  {
    id: "polo-jacquard-towel",
    name: "Polo Jacquard Towel",
    category: "jacquard-towels",
    weave: "Jacquard",
    variants: [v("JT003", 425, "30 × 60")],
  },
  {
    id: "marble-dulex-jacquard",
    name: "Marble Dulex",
    category: "jacquard-towels",
    weave: "Jacquard",
    design: "Flower Pattern",
    variants: [v("JT004", 225, "30 × 60"), v("JT005", 500, "30 × 60")],
  },
  {
    id: "humtum-50-50",
    name: "Humtum 50-50 Towel",
    category: "jacquard-towels",
    weave: "Jacquard",
    variants: [v("JT006", 425, "30 × 60"), v("JT007", 450, "30 × 60")],
  },

  // ── 4. Bath Mats ──────────────────────────────────────────────────
  {
    id: "bath-mat",
    name: "Bath Mat",
    category: "bath-mats",
    colours: ["White"],
    variants: [v("BM001", 200, "18 × 27")],
  },

  // ── 5. White Towels (A. smaller sizes, B./C. larger sizes) ────────
  {
    id: "white-towel",
    name: "White Towel",
    category: "white-towels",
    colours: ["White"],
    variants: [
      v("WT001", 30, "12 × 12"),
      v("WT002", 70, "14 × 21"),
      v("WT003", 50, "12 × 18"),
      v("WT004", 100, "16 × 24"),
      v("WT005", 200, "20 × 40"),
      v("WT006", 350, "24 × 48"),
      v("WT007", 400, null),
      v("WT008", 425, null),
      v("WT009", 450, null),
      v("WT010", 550, null),
      v("WT011", 600, null),
      v("WT012", 550, "36 × 72"),
      v("WT013", 600, "36 × 72"),
      v("WT014", 615, "36 × 72"),
      v("WT015", 700, "36 × 72"),
    ],
  },

  // ── 6. Handloom Towels ────────────────────────────────────────────
  {
    id: "handloom-lining-stripes",
    name: "Lining Stripes",
    category: "handloom-towels",
    weave: "Handloom",
    design: "Lining Stripes",
    variants: [v("HL001", null, "35 × 70"), v("HL002", null, "30 × 16")],
  },
  {
    id: "handloom-checks",
    name: "Checks",
    category: "handloom-towels",
    weave: "Handloom",
    design: "Checks",
    variants: [v("HL003", null, "35 × 70"), v("HL004", null, "30 × 16")],
  },
  {
    id: "handloom-plain",
    name: "Plain",
    category: "handloom-towels",
    weave: "Handloom",
    design: "Plain",
    variants: [v("HL005", null, "35 × 70"), v("HL006", null, "30 × 16")],
  },

  // ── 7. 100% Cotton Towels ─────────────────────────────────────────
  {
    id: "cotton-towels",
    name: "100% Cotton Towels",
    category: "cotton-towels",
    material: "100% Cotton",
    variants: [
      v("CT001", null, "30 × 60"),
      v("CT002", null, "36 × 70"),
      v("CT003", null, "36 × 72"),
      v("CT004", null, "14 × 21"),
      v("CT005", null, "16 × 24"),
      v("CT006", null, "18 × 27"),
      v("CT007", null, "10 × 10"),
    ],
  },

  // Striped Towels: the file has no products for this category yet.
];

/** Distinct sizes, in the order they first appear. */
export function towelSizes(p: TowelProduct): string[] {
  return [...new Set(p.variants.map((x) => x.size).filter((s): s is string => !!s))];
}

/** Distinct GSM values, lowest first. */
export function towelGsms(p: TowelProduct): number[] {
  return [...new Set(p.variants.map((x) => x.gsm).filter((g): g is number => g != null))].sort(
    (a, b) => a - b,
  );
}

/** The towel's own photo, or its category photo. */
export function towelImage(p: TowelProduct): { src: string; alt: string; position?: string } {
  if (p.image) return { src: p.image, alt: p.name };
  const v = CATEGORY_VISUALS[p.category] ?? SECTION_VISUALS.towels;
  return { src: v.image, alt: `${p.name} – ${v.alt}`, position: v.position };
}

export function getTowel(id: string): TowelProduct | undefined {
  return TOWEL_RANGE.find((p) => p.id === id);
}

export function towelPath(p: TowelProduct): string {
  return `/towels/${p.id}`;
}

/** "BT004 – BT008", or the single code. */
export function towelCodeRange(p: TowelProduct): string {
  const first = p.variants[0].code;
  const last = p.variants[p.variants.length - 1].code;
  return first === last ? first : `${first} – ${last}`;
}

/** "425 GSM", "500 – 700 GSM" or "" when no GSM is known. */
export function towelGsmRange(p: TowelProduct): string {
  const g = towelGsms(p);
  if (!g.length) return "";
  return g.length === 1 ? `${g[0]} GSM` : `${g[0]} – ${g[g.length - 1]} GSM`;
}
function listOf(items: string[]): string {
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Description built only from the file's data, unless one is set by hand. */
export function towelDescription(p: TowelProduct, categoryName: string): string {
  if (p.description) return p.description;
  let intro = p.name === categoryName ? p.name : `${p.name} from our ${categoryName} range`;
  if (p.design && p.design !== p.name) intro += ` with a ${p.design.toLowerCase()} design`;
  const sizes = towelSizes(p);
  const gsms = towelGsms(p);
  const avail: string[] = [];
  if (sizes.length) avail.push(`${sizes.length === 1 ? "size" : "sizes"} ${listOf(sizes)} inches`);
  // Long GSM lists read better as a range; every value is still shown in Specifications.
  if (gsms.length > 4) avail.push(`${gsms[0]} to ${gsms[gsms.length - 1]} GSM`);
  else if (gsms.length) avail.push(`${listOf(gsms.map(String))} GSM`);
  return `${intro}.${avail.length ? ` Available in ${avail.join(", ")}.` : ""}`;
}


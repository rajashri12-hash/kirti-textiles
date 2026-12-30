// Catalogue structure: product sections and the categories inside each.
// Add new categories here and they appear in the admin form and filters.

export type SectionId = "towels" | "hospital-bedsheets";

export interface Category {
  id: string;
  label: string;
}

export interface Section {
  id: SectionId;
  label: string;
  path: string;
  tagline: string;
  categories: Category[];
}

export const SECTIONS: Section[] = [
  {
    id: "towels",
    label: "Towels",
    path: "/towels",
    tagline:
      "Bath, hand, jacquard, white, handloom and pure cotton towels, plus bath mats, for hotels, hospitals, retailers and institutions.",
    categories: [
      { id: "bath-towels", label: "Bath Towels" },
      { id: "hand-towels", label: "Hand Towels" },
      { id: "jacquard-towels", label: "Jacquard Towels" },
      { id: "bath-mats", label: "Bath Mats" },
      { id: "white-towels", label: "White Towels" },
      { id: "handloom-towels", label: "Handloom Towels" },
      { id: "cotton-towels", label: "100% Cotton Towels" },
      { id: "striped-towels", label: "Striped Towels" },
    ],
  },
  {
    id: "hospital-bedsheets",
    label: "Hospital Bedsheets",
    path: "/hospital-bedsheets",
    tagline:
      "Durable, easy-care bedsheets made for hospitals, clinics and healthcare institutions.",
    categories: [],
  },
];

export function getSection(id: string | undefined | null): Section | undefined {
  return SECTIONS.find((s) => s.id === id);
}

export function categoryLabel(id: string): string {
  for (const s of SECTIONS) {
    const c = s.categories.find((c) => c.id === id);
    if (c) return c.label;
  }
  return id;
}

export const STOCK_STATUSES = [
  { id: "in_stock", label: "In Stock" },
  { id: "limited", label: "Limited Stock" },
  { id: "made_to_order", label: "Made to Order" },
  { id: "out_of_stock", label: "Out of Stock" },
] as const;

export type StockStatus = (typeof STOCK_STATUSES)[number]["id"];

export function stockLabel(id: string): string {
  return STOCK_STATUSES.find((s) => s.id === id)?.label ?? id;
}

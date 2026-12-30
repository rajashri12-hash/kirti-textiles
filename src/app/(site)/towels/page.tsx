import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/CatalogPage";
import { getSection } from "@/lib/catalog";

const section = getSection("towels")!;

export const metadata: Metadata = {
  title: "Towels",
  description: "Bath towels, hand towels, jacquard towels, 100% cotton towels and white towels from Kirti Textiles.",
};

export default function TowelsPage() {
  return (
    <CatalogPage eyebrow="Product Range" title={section.label} description={section.tagline} section="towels" />
  );
}

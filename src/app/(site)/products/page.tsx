import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/CatalogPage";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse towels and hospital bedsheets from Kirti Textiles.",
};

export default function ProductsPage() {
  return (
    <CatalogPage
      eyebrow="Catalogue"
      title="All Products"
      description="Browse our complete range of towels and hospital bedsheets. Use the filters to find products by category, size, weight, GSM, material, colour and availability."
    />
  );
}

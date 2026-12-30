import type { Metadata } from "next";
import { CatalogPage } from "@/components/site/CatalogPage";
import { getSection } from "@/lib/catalog";

const section = getSection("hospital-bedsheets")!;

export const metadata: Metadata = {
  title: "Hospital Bedsheets",
  description: "Hospital bedsheets for hospitals, clinics and healthcare institutions from Kirti Textiles.",
};

export default function HospitalBedsheetsPage() {
  return (
    <CatalogPage
      eyebrow="Product Range"
      title={section.label}
      description={section.tagline}
      section="hospital-bedsheets"
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TowelDetail } from "@/components/site/TowelDetail";
import { categoryLabel } from "@/lib/catalog";
import { TOWEL_RANGE, getTowel } from "@/lib/towelRange";

export function generateStaticParams() {
  return TOWEL_RANGE.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/towels/[id]">): Promise<Metadata> {
  const towel = getTowel((await params).id);
  if (!towel) return { title: "Towel not found" };
  return {
    title: `${towel.name} – ${categoryLabel(towel.category)}`,
    description: towel.description,
  };
}

export default async function TowelPage({ params }: PageProps<"/towels/[id]">) {
  const towel = getTowel((await params).id);
  if (!towel) notFound();
  return (
    <div className="container-page py-8 sm:py-12">
      <TowelDetail product={towel} />
    </div>
  );
}

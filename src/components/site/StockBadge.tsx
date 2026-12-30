import { stockLabel } from "@/lib/catalog";

const STYLES: Record<string, string> = {
  in_stock: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  limited: "bg-amber-50 text-amber-700 ring-amber-600/20",
  made_to_order: "bg-sky-50 text-sky-700 ring-sky-600/20",
  out_of_stock: "bg-red-50 text-red-700 ring-red-600/20",
};

export function StockBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        STYLES[status] ?? "bg-gray-50 text-gray-700 ring-gray-500/20"
      }`}
    >
      {stockLabel(status)}
    </span>
  );
}

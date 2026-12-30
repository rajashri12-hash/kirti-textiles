"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SECTIONS, STOCK_STATUSES, categoryLabel, getSection, type StockStatus } from "@/lib/catalog";
import { deleteProduct, fetchAllProducts, updateProductFields } from "@/lib/products";
import type { Product } from "@/lib/types";
import { ImageIcon, SearchIcon } from "@/components/icons";
import { Spinner } from "@/components/admin/AdminShell";
import { Toggle } from "@/components/admin/ProductForm";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    fetchAllProducts()
      .then(setProducts)
      .catch((err) => {
        console.error(err);
        setError("Could not load products. Check that the Firestore security rules are deployed.");
      });
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (products ?? []).filter(
      (p) =>
        (!sectionFilter || p.section === sectionFilter) &&
        (!term || p.name.toLowerCase().includes(term) || p.material.toLowerCase().includes(term)),
    );
  }, [products, q, sectionFilter]);

  async function patch(p: Product, fields: Partial<Pick<Product, "active" | "stockStatus" | "featured">>) {
    setBusyId(p.id);
    setError("");
    try {
      await updateProductFields(p.id, fields);
      setProducts((list) => list?.map((x) => (x.id === p.id ? { ...x, ...fields } : x)) ?? null);
    } catch (err) {
      console.error(err);
      setError(`Could not update “${p.name}”.`);
    } finally {
      setBusyId("");
    }
  }

  async function remove(p: Product) {
    if (!confirm(`Delete “${p.name}” permanently? This also deletes its images. To hide it instead, switch it to inactive.`)) return;
    setBusyId(p.id);
    setError("");
    try {
      await deleteProduct(p);
      setProducts((list) => list?.filter((x) => x.id !== p.id) ?? null);
    } catch (err) {
      console.error(err);
      setError(`Could not delete “${p.name}”.`);
    } finally {
      setBusyId("");
    }
  }

  if (!products && !error) return <Spinner label="Loading products…" />;

  const stats = [
    { label: "Total products", value: products?.length ?? 0 },
    { label: "Active", value: products?.filter((p) => p.active).length ?? 0 },
    { label: "Inactive", value: products?.filter((p) => !p.active).length ?? 0 },
    { label: "Out of stock", value: products?.filter((p) => p.stockStatus === "out_of_stock").length ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="font-serif text-3xl font-semibold">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">
          + Add product
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs tracking-wide text-muted uppercase">{s.label}</p>
            <p className="mt-1 font-serif text-3xl font-semibold">{s.value}</p>
          </div>
        ))}
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="rounded-xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search</span>
            <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" width={16} height={16} />
            <input className="input pl-9" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select className="input sm:w-56" value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
            <option value="">All ranges</option>
            {SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-semibold">{products?.length ? "No products match your search" : "No products yet"}</p>
            {!products?.length && (
              <Link href="/admin/products/new" className="btn-primary mt-4">
                Add your first product
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-sm">
              <thead>
                <tr className="border-b border-line bg-cream text-left text-xs tracking-wide text-muted uppercase">
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Range</th>
                  <th className="px-4 py-3 font-semibold">GSM / Weight</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Active</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className={`border-b border-line last:border-0 ${busyId === p.id ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-cream">
                          {p.images[0] ? (
                            <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />
                          ) : (
                            <ImageIcon className="m-3.5 text-muted/50" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link href={`/admin/products/${p.id}`} className="font-semibold text-ink hover:text-brand">
                            {p.name}
                          </Link>
                          <p className="truncate text-xs text-muted">
                            {p.categories.map(categoryLabel).join(", ") || "—"}
                            {p.featured && <span className="ml-2 text-accent">★ Featured</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{getSection(p.section)?.label}</td>
                    <td className="px-4 py-3 text-muted">
                      {p.gsm ?? "—"} / {p.weightGrams != null ? `${p.weightGrams} g` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="input w-auto min-w-40 py-1.5"
                        value={p.stockStatus}
                        disabled={busyId === p.id}
                        onChange={(e) => patch(p, { stockStatus: e.target.value as StockStatus })}
                        aria-label={`Stock status for ${p.name}`}
                      >
                        {STOCK_STATUSES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <Toggle label={`Active: ${p.name}`} hideLabel checked={p.active} onChange={(v) => patch(p, { active: v })} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-3 font-semibold">
                        {p.active && (
                          <Link href={`/products/${p.slug}`} target="_blank" className="text-muted hover:text-ink">
                            View
                          </Link>
                        )}
                        <Link href={`/admin/products/${p.id}`} className="text-brand hover:underline">
                          Edit
                        </Link>
                        <button type="button" onClick={() => remove(p)} className="text-red-600 hover:underline" disabled={busyId === p.id}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

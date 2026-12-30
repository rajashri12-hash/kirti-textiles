"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SECTIONS, STOCK_STATUSES, getSection, type SectionId, type StockStatus } from "@/lib/catalog";
import { deleteImageFile, newProductId, saveProduct, uploadProductImage } from "@/lib/products";
import type { Product, ProductImage, ProductInput, ProductSpec } from "@/lib/types";
import { UploadIcon } from "@/components/icons";
import { TagInput } from "./TagInput";

interface FormState {
  name: string;
  section: SectionId;
  categories: string[];
  shortDescription: string;
  description: string;
  images: ProductImage[];
  sizes: string[];
  weightGrams: string;
  gsm: string;
  material: string;
  colours: string[];
  stockStatus: StockStatus;
  moq: string;
  specs: ProductSpec[];
  active: boolean;
  featured: boolean;
}

function toForm(p?: Product): FormState {
  return {
    name: p?.name ?? "",
    section: p?.section ?? "towels",
    categories: p?.categories ?? [],
    shortDescription: p?.shortDescription ?? "",
    description: p?.description ?? "",
    images: p?.images ?? [],
    sizes: p?.sizes ?? [],
    weightGrams: p?.weightGrams != null ? String(p.weightGrams) : "",
    gsm: p?.gsm != null ? String(p.gsm) : "",
    material: p?.material ?? "",
    colours: p?.colours ?? [],
    stockStatus: p?.stockStatus ?? "in_stock",
    moq: p?.moq ?? "",
    specs: p?.specs ?? [],
    active: p?.active ?? true,
    featured: p?.featured ?? false,
  };
}

function parseNumber(v: string): number | null {
  if (!v.trim()) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isNew = !product;
  // A new product needs its ID up front so images can be uploaded under it.
  const [productId] = useState(() => product?.id ?? newProductId());
  const [form, setForm] = useState<FormState>(() => toForm(product));
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  // Images uploaded in this session (deleted if the form is abandoned) and
  // saved images removed in this session (deleted only once the save succeeds).
  const sessionUploads = useRef<Set<string>>(new Set());
  const removedSaved = useRef<string[]>([]);

  const section = getSection(form.section)!;
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const list = Array.from(files);
    setUploading((n) => n + list.length);
    await Promise.all(
      list.map(async (file) => {
        try {
          const img = await uploadProductImage(productId, file);
          sessionUploads.current.add(img.path);
          setForm((f) => ({ ...f, images: [...f.images, img] }));
        } catch (err) {
          setError(err instanceof Error ? err.message : `Could not upload ${file.name}.`);
        } finally {
          setUploading((n) => n - 1);
        }
      }),
    );
    if (fileInput.current) fileInput.current.value = "";
  }

  function removeImage(img: ProductImage) {
    set("images", form.images.filter((i) => i.path !== img.path));
    if (sessionUploads.current.has(img.path)) {
      sessionUploads.current.delete(img.path);
      void deleteImageFile(img.path);
    } else {
      removedSaved.current.push(img.path);
    }
  }

  function moveImage(index: number, dir: -1 | 1) {
    const next = [...form.images];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    set("images", next);
  }

  async function onCancel() {
    await Promise.all([...sessionUploads.current].map(deleteImageFile));
    router.push("/admin");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const weightGrams = parseNumber(form.weightGrams);
    const gsm = parseNumber(form.gsm);
    if (!form.name.trim()) return setError("Product name is required.");
    if (Number.isNaN(weightGrams)) return setError("Weight must be a positive number (grams).");
    if (Number.isNaN(gsm)) return setError("GSM must be a positive number.");
    if (uploading) return setError("Please wait for image uploads to finish.");

    const validCategories = new Set(section.categories.map((c) => c.id));
    const input: ProductInput = {
      name: form.name.trim(),
      slug: product?.slug ?? "",
      section: form.section,
      categories: form.categories.filter((c) => validCategories.has(c)),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      images: form.images,
      sizes: form.sizes,
      weightGrams,
      gsm,
      material: form.material.trim(),
      colours: form.colours,
      stockStatus: form.stockStatus,
      moq: form.moq.trim(),
      specs: form.specs
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label && s.value),
      active: form.active,
      featured: form.featured,
    };

    setSaving(true);
    try {
      await saveProduct(productId, input, isNew);
      await Promise.all(removedSaved.current.map(deleteImageFile));
      sessionUploads.current.clear();
      router.push("/admin");
    } catch (err) {
      console.error(err);
      setError(
        (err as { code?: string }).code === "permission-denied"
          ? "Permission denied. Make sure your account is listed in the admins collection and the security rules are deployed."
          : "Could not save the product. Please try again.",
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link href="/admin" className="text-sm text-muted hover:text-ink">
            ← Back to products
          </Link>
          <h1 className="mt-1 font-serif text-3xl font-semibold">{isNew ? "Add product" : "Edit product"}</h1>
        </div>
        <div className="flex gap-3">
          <button type="button" className="btn-outline" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving || uploading > 0}>
            {saving ? "Saving…" : isNew ? "Create product" : "Save changes"}
          </button>
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Basic details">
            <Field label="Product name" required>
              <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={200} required />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product range" required>
                <select
                  className="input"
                  value={form.section}
                  onChange={(e) => {
                    set("section", e.target.value as SectionId);
                    set("categories", []);
                  }}
                >
                  {SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Stock status">
                <select
                  className="input"
                  value={form.stockStatus}
                  onChange={(e) => set("stockStatus", e.target.value as StockStatus)}
                >
                  {STOCK_STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {section.categories.length > 0 && (
              <div>
                <p className="label">Categories (select all that apply)</p>
                <div className="flex flex-wrap gap-2">
                  {section.categories.map((c) => {
                    const on = form.categories.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          set("categories", on ? form.categories.filter((x) => x !== c.id) : [...form.categories, c.id])
                        }
                        className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                          on ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"
                        }`}
                        aria-pressed={on}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <Field label="Short description" hint="Shown near the top of the product page.">
              <textarea
                className="input min-h-20"
                value={form.shortDescription}
                onChange={(e) => set("shortDescription", e.target.value)}
                maxLength={500}
              />
            </Field>
            <Field label="Full description" hint="Shown in the Description tab.">
              <textarea
                className="input min-h-36"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                maxLength={10000}
              />
            </Field>
          </Card>

          <Card title="Specifications">
            <Field group label="Sizes" hint="Type a size and press Enter, e.g. 70 x 140 cm">
              <TagInput values={form.sizes} onChange={(v) => set("sizes", v)} placeholder="Add a size…" label="Sizes" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Weight (g)">
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={form.weightGrams}
                  onChange={(e) => set("weightGrams", e.target.value)}
                />
              </Field>
              <Field label="GSM">
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={form.gsm}
                  onChange={(e) => set("gsm", e.target.value)}
                />
              </Field>
              <Field label="Material">
                <input className="input" value={form.material} onChange={(e) => set("material", e.target.value)} maxLength={200} />
              </Field>
              <Field label="MOQ (minimum order quantity)">
                <input
                  className="input"
                  value={form.moq}
                  onChange={(e) => set("moq", e.target.value)}
                  maxLength={100}
                  placeholder="e.g. 100 pieces"
                />
              </Field>
            </div>
            <Field group label="Colours" hint="Type a colour and press Enter.">
              <TagInput values={form.colours} onChange={(v) => set("colours", v)} placeholder="Add a colour…" label="Colours" />
            </Field>

            <div>
              <p className="label">Extra specifications</p>
              <p className="mb-3 text-xs text-muted">
                Optional rows added to the Additional Information table (e.g. Weave, Pattern, Packing).
              </p>
              <div className="space-y-2">
                {form.specs.map((s, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className="input"
                      placeholder="Label"
                      value={s.label}
                      maxLength={100}
                      onChange={(e) =>
                        set("specs", form.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))
                      }
                    />
                    <input
                      className="input"
                      placeholder="Value"
                      value={s.value}
                      maxLength={300}
                      onChange={(e) =>
                        set("specs", form.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))
                      }
                    />
                    <button
                      type="button"
                      className="px-2 text-sm font-semibold text-red-600 hover:underline"
                      onClick={() => set("specs", form.specs.filter((_, j) => j !== i))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-3 text-sm font-semibold text-brand hover:underline"
                onClick={() => set("specs", [...form.specs, { label: "", value: "" }])}
              >
                + Add specification
              </button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Visibility">
            <Toggle
              label="Active (visible on website)"
              checked={form.active}
              onChange={(v) => set("active", v)}
            />
            <Toggle label="Featured on home page" checked={form.featured} onChange={(v) => set("featured", v)} />
          </Card>

          <Card title="Images">
            <p className="-mt-2 text-xs text-muted">The first image is the main image. JPG, PNG or WebP, up to 8 MB each.</p>
            {form.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {form.images.map((img, i) => (
                  <div key={img.path} className="overflow-hidden rounded-md border border-line bg-white">
                    <div className="relative aspect-square bg-cream">
                      <Image src={img.url} alt="" fill sizes="180px" className="object-cover" />
                      {i === 0 && (
                        <span className="absolute top-1.5 left-1.5 rounded bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          MAIN
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between px-2 py-1.5 text-xs">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="px-1 disabled:opacity-30" aria-label="Move left">
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(i, 1)}
                          disabled={i === form.images.length - 1}
                          className="px-1 disabled:opacity-30"
                          aria-label="Move right"
                        >
                          →
                        </button>
                      </div>
                      <button type="button" onClick={() => removeImage(img)} className="font-semibold text-red-600 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-cream px-4 py-6 text-sm text-muted hover:border-brand hover:text-brand"
              disabled={form.images.length >= 20}
            >
              <UploadIcon />
              {uploading ? `Uploading ${uploading} image${uploading > 1 ? "s" : ""}…` : "Upload images"}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
          </Card>
        </div>
      </div>
    </form>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <h2 className="mb-5 text-sm font-semibold tracking-wider text-ink uppercase">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  required,
  group,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  /** Render as a div, for controls that contain their own buttons. */
  group?: boolean;
  children: React.ReactNode;
}) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="block">
      <span className="label">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </Tag>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hideLabel,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hideLabel?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm text-ink">
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-brand" : "bg-line"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </label>
  );
}

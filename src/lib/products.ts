import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "./firebase";
import type { Product, ProductInput, ProductImage } from "./types";

const productsCol = collection(db, "products");

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function toMillis(v: unknown): number | null {
  return v instanceof Timestamp ? v.toMillis() : null;
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function strArr(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

export function productFromDoc(id: string, d: DocumentData): Product {
  return {
    id,
    name: str(d.name),
    slug: str(d.slug) || id,
    section: d.section === "hospital-bedsheets" ? "hospital-bedsheets" : "towels",
    categories: strArr(d.categories),
    shortDescription: str(d.shortDescription),
    description: str(d.description),
    images: Array.isArray(d.images)
      ? d.images.filter((i: ProductImage) => i && typeof i.url === "string")
      : [],
    sizes: strArr(d.sizes),
    weightGrams: num(d.weightGrams),
    gsm: num(d.gsm),
    material: str(d.material),
    colours: strArr(d.colours),
    stockStatus: d.stockStatus ?? "in_stock",
    moq: str(d.moq),
    specs: Array.isArray(d.specs)
      ? d.specs.filter((s: { label?: unknown }) => s && typeof s.label === "string")
      : [],
    active: d.active === true,
    featured: d.featured === true,
    createdAt: toMillis(d.createdAt),
    updatedAt: toMillis(d.updatedAt),
  };
}

function newestFirst(a: Product, b: Product) {
  return (b.createdAt ?? 0) - (a.createdAt ?? 0);
}

/** Public catalogue: active products only (the security rules require the filter). */
export async function fetchActiveProducts(): Promise<Product[]> {
  const snap = await getDocs(query(productsCol, where("active", "==", true)));
  return snap.docs.map((d) => productFromDoc(d.id, d.data())).sort(newestFirst);
}

export async function fetchActiveProductBySlug(slug: string): Promise<Product | null> {
  const snap = await getDocs(
    query(productsCol, where("active", "==", true), where("slug", "==", slug), limit(1)),
  );
  const d = snap.docs[0];
  return d ? productFromDoc(d.id, d.data()) : null;
}

/** Admin only: every product, including deactivated ones. */
export async function fetchAllProducts(): Promise<Product[]> {
  const snap = await getDocs(productsCol);
  return snap.docs.map((d) => productFromDoc(d.id, d.data())).sort(newestFirst);
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(productsCol, id));
  return snap.exists() ? productFromDoc(snap.id, snap.data()) : null;
}

export function newProductId(): string {
  return doc(productsCol).id;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/%/g, " percent ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Returns a slug not used by any other product. */
async function uniqueSlug(name: string, productId: string): Promise<string> {
  const base = slugify(name) || "product";
  let candidate = base;
  for (let i = 2; i < 50; i++) {
    const snap = await getDocs(query(productsCol, where("slug", "==", candidate), limit(2)));
    if (snap.docs.every((d) => d.id === productId)) return candidate;
    candidate = `${base}-${i}`;
  }
  return `${base}-${productId.slice(0, 6).toLowerCase()}`;
}

export async function saveProduct(
  id: string,
  input: ProductInput,
  isNew: boolean,
): Promise<void> {
  // Keep an existing slug so shared product links don't break on rename.
  const slug = input.slug || (await uniqueSlug(input.name, id));
  const data = { ...input, slug, updatedAt: serverTimestamp() };
  if (isNew) {
    await setDoc(doc(productsCol, id), { ...data, createdAt: serverTimestamp() });
  } else {
    await updateDoc(doc(productsCol, id), data);
  }
}

export async function updateProductFields(
  id: string,
  fields: Partial<Pick<Product, "active" | "stockStatus" | "featured">>,
): Promise<void> {
  await updateDoc(doc(productsCol, id), { ...fields, updatedAt: serverTimestamp() });
}

export async function deleteProduct(product: Product): Promise<void> {
  await deleteDoc(doc(productsCol, product.id));
  await Promise.all(product.images.map((img) => deleteImageFile(img.path)));
}

export async function uploadProductImage(productId: string, file: File): Promise<ProductImage> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image.`);
  if (file.size > MAX_IMAGE_BYTES) throw new Error(`${file.name} is larger than 8 MB.`);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `products/${productId}/${Date.now()}-${safeName}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type });
  return { url: await getDownloadURL(fileRef), path };
}

export async function deleteImageFile(path: string): Promise<void> {
  if (!path) return;
  try {
    await deleteObject(ref(storage, path));
  } catch (err) {
    // A missing file is fine; anything else is worth knowing about.
    if ((err as { code?: string }).code !== "storage/object-not-found") {
      console.error("Failed to delete image", path, err);
    }
  }
}

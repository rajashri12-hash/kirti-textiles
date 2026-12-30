import { fetchActiveProducts } from "./products";
import type { Product } from "./types";

// Shares one Firestore read across catalogue pages during a visit.
const TTL_MS = 60_000;
let cached: { at: number; promise: Promise<Product[]> } | null = null;

export function getActiveProducts(): Promise<Product[]> {
  if (!cached || Date.now() - cached.at > TTL_MS) {
    const promise = fetchActiveProducts();
    promise.catch(() => {
      cached = null;
    });
    cached = { at: Date.now(), promise };
  }
  return cached.promise;
}

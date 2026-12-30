"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getActiveProducts } from "@/lib/catalogCache";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

/** Featured products, falling back to the newest ones. Hidden when the catalogue is empty. */
export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getActiveProducts()
      .then((all) => {
        const featured = all.filter((p) => p.featured);
        setProducts((featured.length ? featured : all).slice(0, 8));
      })
      .catch((err) => console.error(err));
  }, []);

  if (!products.length) return null;

  return (
    <section className="pb-20 sm:pb-24">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Our Products</p>
            <h2 className="section-title">Featured products</h2>
          </div>
          <Link href="/products" className="shrink-0 text-sm font-semibold text-brand transition-colors hover:text-brand-dark">
            View all products →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

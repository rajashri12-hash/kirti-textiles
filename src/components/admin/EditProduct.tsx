"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchProductById } from "@/lib/products";
import type { Product } from "@/lib/types";
import { Spinner } from "./AdminShell";
import { ProductForm } from "./ProductForm";

export function EditProduct({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null | undefined>(undefined);

  useEffect(() => {
    fetchProductById(id)
      .then(setProduct)
      .catch((err) => {
        console.error(err);
        setProduct(null);
      });
  }, [id]);

  if (product === undefined) return <Spinner label="Loading product…" />;
  if (product === null) {
    return (
      <div className="py-16 text-center">
        <p className="font-semibold">Product not found.</p>
        <Link href="/admin" className="btn-outline mt-4">
          Back to products
        </Link>
      </div>
    );
  }
  return <ProductForm product={product} />;
}

import { Suspense } from "react";
import { ProductDetail, ProductDetailSkeleton } from "@/components/site/ProductDetail";

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <div className="container-page py-8 sm:py-12">
      <Suspense fallback={<ProductDetailSkeleton />}>
        {params.then(({ slug }) => (
          <ProductDetail slug={decodeURIComponent(slug)} />
        ))}
      </Suspense>
    </div>
  );
}

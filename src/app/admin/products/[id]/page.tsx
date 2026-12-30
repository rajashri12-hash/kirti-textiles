import { Suspense } from "react";
import { Spinner } from "@/components/admin/AdminShell";
import { EditProduct } from "@/components/admin/EditProduct";

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<Spinner />}>
      {params.then(({ id }) => (
        <EditProduct id={id} />
      ))}
    </Suspense>
  );
}

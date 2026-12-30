import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell, Spinner } from "@/components/admin/AdminShell";
import { AuthProvider } from "@/components/admin/AuthProvider";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AuthProvider>
      <Suspense fallback={<Spinner />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </AuthProvider>
  );
}

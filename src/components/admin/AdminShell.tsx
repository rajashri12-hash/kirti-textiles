"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { useAuth } from "./AuthProvider";

const NAV = [
  { href: "/admin", label: "Products" },
  { href: "/admin/products/new", label: "Add Product" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/settings", label: "Settings" },
];

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-muted">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
      {label}
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (!loading && !user && !isLogin) router.replace("/admin/login");
  }, [loading, user, isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (loading || !user) return <Spinner />;

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-4">
        <div className="max-w-md rounded-xl border border-line bg-white p-8 text-center">
          <h1 className="font-serif text-2xl font-semibold">Not authorised</h1>
          <p className="mt-3 text-sm text-muted">
            You are signed in as <strong>{user.email}</strong>, but this account is not an admin.
            Add a document with ID <code className="rounded bg-cream px-1">{user.uid}</code> to the{" "}
            <code className="rounded bg-cream px-1">admins</code> collection in Firestore.
          </p>
          <button type="button" className="btn-outline mt-6" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" || /^\/admin\/products\/(?!new)/.test(pathname) : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMenuOpen(false)}
          className={`rounded-md px-3 py-2 text-sm font-medium ${
            isActive(item.href) ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="hidden w-60 shrink-0 flex-col bg-brand-dark p-4 lg:flex">
        <SidebarContent nav={nav} email={user.email} onLogout={logout} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-brand-dark p-4">
            <SidebarContent nav={nav} email={user.email} onLogout={logout} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-white px-4 py-3 sm:px-8">
          <p className="font-serif font-semibold lg:hidden">Kirti Textiles Admin</p>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden truncate text-sm text-muted sm:inline">
              Signed in as <strong className="font-medium text-ink">{user.email}</strong>
            </span>
            <button type="button" onClick={logout} className="btn-outline px-3 py-1.5 text-sm">
              Sign out
            </button>
            <button type="button" className="lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  nav,
  email,
  onLogout,
}: {
  nav: React.ReactNode;
  email: string | null;
  onLogout: () => void;
}) {
  return (
    <>
      <Link href="/admin" className="mb-8 px-3 pt-2">
        <p className="font-serif text-lg font-semibold text-white">Kirti Textiles</p>
        <p className="text-xs tracking-widest text-white/50 uppercase">Admin Panel</p>
      </Link>
      {nav}
      <div className="mt-auto space-y-3 border-t border-white/10 px-3 pt-4">
        <Link href="/" target="_blank" className="block text-sm text-white/70 hover:text-white">
          View website ↗
        </Link>
        <p className="truncate text-xs text-white/50">{email}</p>
        <button type="button" onClick={onLogout} className="text-sm font-semibold text-white/80 hover:text-white">
          Sign out
        </button>
      </div>
    </>
  );
}

"use client";

import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import Link from "next/link";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";

/**
 * Staff sign-in entry point in the site header. Shows "Admin Login" to
 * visitors, and "Dashboard" + "Sign out" once someone is signed in.
 * Whether the account is actually an admin is checked inside /admin.
 */
export function AdminAccess({ variant, onNavigate }: { variant: "desktop" | "mobile"; onNavigate?: () => void }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Avoid flashing the wrong state while Firebase restores the session.
  if (user === undefined) return null;

  const link =
    variant === "desktop"
      ? "rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
      : "rounded-md px-2 py-3 text-left text-sm font-medium text-ink";

  if (!user) {
    return (
      <Link href="/admin/login" onClick={onNavigate} className={link}>
        Admin Login
      </Link>
    );
  }

  return (
    <>
      <Link href="/admin" onClick={onNavigate} className={link}>
        Dashboard
      </Link>
      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          void signOut(auth);
        }}
        className={link}
      >
        Sign out
      </button>
    </>
  );
}

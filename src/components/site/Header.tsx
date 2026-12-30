"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { SECTIONS } from "@/lib/catalog";
import { CloseIcon, MenuIcon, WhatsAppIcon } from "@/components/icons";
import { AdminAccess } from "./AdminAccess";
import { useSettings } from "./SettingsProvider";
import { GENERAL_ENQUIRY_MESSAGE, whatsappLink } from "@/lib/whatsapp";

const NAV = [
  { href: "/", label: "Home" },
  ...SECTIONS.map((s) => ({ href: s.path, label: s.label })),
  { href: "/products", label: "All Products" },
  { href: "/enquiry", label: "Custom Requirements" },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Kirti Textiles home">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand font-serif text-xl font-semibold text-white ring-1 ring-accent/40 ring-offset-2">
        K
      </span>
      <span className="leading-tight">
        <span className="block font-serif text-lg font-semibold tracking-tight text-ink">
          Kirti Textiles
        </span>
        <span className="block text-[10px] font-medium tracking-[0.2em] text-muted uppercase">
          Towels · Hospital Linen
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { whatsappNumber } = useSettings();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-md">
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          <NavLinks variant="desktop" />
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center lg:flex">
            <AdminAccess variant="desktop" />
          </div>
          <a
            href={whatsappLink(whatsappNumber, GENERAL_ENQUIRY_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp hidden px-4 sm:inline-flex"
          >
            <WhatsAppIcon width={16} height={16} />
            WhatsApp Us
          </a>
          <button
            type="button"
            className="rounded-md p-2 text-ink lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-white lg:hidden" aria-label="Mobile">
          <div className="container-page flex flex-col py-2">
            <NavLinks variant="mobile" onNavigate={() => setOpen(false)} />
            <div className="mt-1 flex flex-col border-t border-line pt-1">
              <AdminAccess variant="mobile" onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

type NavLinksProps = { variant: "desktop" | "mobile"; onNavigate?: () => void };

// usePathname suspends on dynamic routes during prerendering, so the
// active-state links render inside Suspense with plain links as the fallback.
function NavLinks(props: NavLinksProps) {
  return (
    <Suspense fallback={<NavLinkList {...props} pathname="" />}>
      <ActiveNavLinks {...props} />
    </Suspense>
  );
}

function ActiveNavLinks(props: NavLinksProps) {
  return <NavLinkList {...props} pathname={usePathname()} />;
}

function NavLinkList({ variant, onNavigate, pathname }: NavLinksProps & { pathname: string }) {
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const base =
    variant === "desktop"
      ? "relative px-3 py-2 text-sm font-medium transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100"
      : "rounded-md px-2 py-3 text-sm font-medium";
  const idle = variant === "desktop" ? "text-muted hover:text-ink" : "text-ink";

  return NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={onNavigate}
      className={`${base} ${isActive(item.href) ? "text-brand after:scale-x-100" : idle}`}
    >
      {item.label}
    </Link>
  ));
}

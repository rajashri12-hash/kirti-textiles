"use client";

import Link from "next/link";
import { SECTIONS } from "@/lib/catalog";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { GENERAL_ENQUIRY_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { useSettings } from "./SettingsProvider";

function formatNumber(n: string) {
  return n.startsWith("91") && n.length === 12 ? `+91 ${n.slice(2, 7)} ${n.slice(7)}` : `+${n}`;
}

export function Footer({ year }: { year: React.ReactNode }) {
  const settings = useSettings();

  return (
    <footer className="mt-auto bg-brand-dark text-white/80">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-xl font-semibold text-white">Kirti Textiles</p>
          <p className="mt-3 text-sm leading-relaxed">
            Manufacturer and supplier of towels and hospital bedsheets for wholesale and
            institutional buyers.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold tracking-wide text-white uppercase">Towels</p>
          <ul className="mt-4 space-y-2 text-sm">
            {SECTIONS[0].categories.map((c) => (
              <li key={c.id}>
                <Link href={`/towels?category=${c.id}`} className="hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold tracking-wide text-white uppercase">Explore</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/hospital-bedsheets" className="hover:text-white">
                Hospital Bedsheets
              </Link>
            </li>
            <li>
              <Link href="/products" className="hover:text-white">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/enquiry" className="hover:text-white">
                Custom Requirements
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold tracking-wide text-white uppercase">Contact</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={whatsappLink(settings.whatsappNumber, GENERAL_ENQUIRY_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white"
              >
                <WhatsAppIcon width={16} height={16} />
                {formatNumber(settings.whatsappNumber)}
              </a>
            </li>
            {settings.phone && (
              <li>
                <a href={`tel:${settings.phone}`} className="flex items-center gap-2 hover:text-white">
                  <PhoneIcon width={16} height={16} />
                  {settings.phone}
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:text-white">
                  <MailIcon width={16} height={16} />
                  {settings.email}
                </a>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2">
                <PinIcon width={16} height={16} className="mt-0.5 shrink-0" />
                <span className="whitespace-pre-line">{settings.address}</span>
              </li>
            )}
            {settings.businessHours && <li className="text-white/60">{settings.businessHours}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {year} Kirti Textiles. All rights reserved.</p>
          <Link href="/admin" className="hover:text-white/80">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

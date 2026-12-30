"use client";

import { WhatsAppIcon } from "@/components/icons";
import { GENERAL_ENQUIRY_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { useSettings } from "./SettingsProvider";

export function WhatsAppFloat() {
  const { whatsappNumber } = useSettings();
  return (
    <a
      href={whatsappLink(whatsappNumber, GENERAL_ENQUIRY_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Kirti Textiles on WhatsApp"
      className="fixed right-4 bottom-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon width={28} height={28} />
    </a>
  );
}

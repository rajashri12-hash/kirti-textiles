import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { SiteSettings } from "./types";

// Default WhatsApp number (country code + number, digits only).
// Override with NEXT_PUBLIC_WHATSAPP_NUMBER or from Admin → Settings.
export const DEFAULT_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919890333708";

export const DEFAULT_SETTINGS: SiteSettings = {
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  phone: "",
  email: "",
  address: "",
  businessHours: "",
};

const settingsRef = doc(db, "settings", "site");

export async function fetchSettings(): Promise<SiteSettings> {
  const snap = await getDoc(settingsRef);
  if (!snap.exists()) return DEFAULT_SETTINGS;
  const d = snap.data();
  return {
    whatsappNumber: normalizePhone(d.whatsappNumber) || DEFAULT_WHATSAPP_NUMBER,
    phone: d.phone ?? "",
    email: d.email ?? "",
    address: d.address ?? "",
    businessHours: d.businessHours ?? "",
  };
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  await setDoc(settingsRef, {
    ...settings,
    whatsappNumber: normalizePhone(settings.whatsappNumber),
  });
}

/** Digits only. A bare 10-digit Indian mobile number gets the 91 prefix. */
export function normalizePhone(value: unknown): string {
  if (typeof value !== "string") return "";
  const digits = value.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

"use client";

import { useEffect, useState } from "react";
import { Spinner } from "@/components/admin/AdminShell";
import { fetchSettings, normalizePhone, saveSettings } from "@/lib/settings";
import type { SiteSettings } from "@/lib/types";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetchSettings()
      .then(setSettings)
      .catch((err) => {
        console.error(err);
        setMessage({ ok: false, text: "Could not load settings." });
      });
  }, []);

  if (!settings) return message ? <p className="text-red-700">{message.text}</p> : <Spinner />;

  const update = (key: keyof SiteSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setSettings({ ...settings, [key]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setMessage(null);
    const wa = normalizePhone(settings.whatsappNumber);
    if (wa.length < 10 || wa.length > 15) {
      setMessage({ ok: false, text: "Enter a valid WhatsApp number with country code, e.g. 91 98903 33708." });
      return;
    }
    setSaving(true);
    try {
      await saveSettings({ ...settings, whatsappNumber: wa });
      setSettings({ ...settings, whatsappNumber: wa });
      setMessage({ ok: true, text: "Settings saved. The website will use them on the next page load." });
    } catch (err) {
      console.error(err);
      setMessage({ ok: false, text: "Could not save settings." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-6">
      <h1 className="font-serif text-3xl font-semibold">Settings</h1>

      <section className="space-y-4 rounded-xl border border-line bg-white p-6">
        <h2 className="text-sm font-semibold tracking-wider uppercase">WhatsApp enquiries</h2>
        <label className="block">
          <span className="label">WhatsApp number</span>
          <input className="input" value={settings.whatsappNumber} onChange={update("whatsappNumber")} inputMode="tel" />
          <span className="mt-1 block text-xs text-muted">
            Include the country code (91 for India). Every “Enquire” button on the website opens a chat with this number.
          </span>
        </label>
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-white p-6">
        <h2 className="text-sm font-semibold tracking-wider uppercase">Contact details (shown in footer)</h2>
        <p className="-mt-2 text-xs text-muted">Leave a field empty to hide it on the website.</p>
        <label className="block">
          <span className="label">Phone</span>
          <input className="input" value={settings.phone} onChange={update("phone")} inputMode="tel" maxLength={30} />
        </label>
        <label className="block">
          <span className="label">Email</span>
          <input className="input" type="email" value={settings.email} onChange={update("email")} maxLength={200} />
        </label>
        <label className="block">
          <span className="label">Address</span>
          <textarea className="input min-h-24" value={settings.address} onChange={update("address")} maxLength={500} />
        </label>
        <label className="block">
          <span className="label">Business hours</span>
          <input
            className="input"
            value={settings.businessHours}
            onChange={update("businessHours")}
            maxLength={120}
            placeholder="e.g. Mon–Sat, 10 AM – 7 PM"
          />
        </label>
      </section>

      {message && (
        <p className={`rounded-md px-4 py-3 text-sm ${message.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </p>
      )}
      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

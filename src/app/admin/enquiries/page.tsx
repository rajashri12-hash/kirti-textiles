"use client";

import { useEffect, useState } from "react";
import { attachmentUrl, deleteEnquiry, fetchEnquiries, setEnquiryStatus } from "@/lib/enquiries";
import type { Enquiry, EnquiryStatus } from "@/lib/types";
import { FileIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { Spinner } from "@/components/admin/AdminShell";
import { normalizePhone } from "@/lib/settings";

const STATUSES: { id: EnquiryStatus; label: string; style: string }[] = [
  { id: "new", label: "New", style: "bg-sky-50 text-sky-700" },
  { id: "contacted", label: "Contacted", style: "bg-amber-50 text-amber-700" },
  { id: "closed", label: "Closed", style: "bg-gray-100 text-gray-600" },
];

function formatDate(ms: number | null) {
  return ms
    ? new Date(ms).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "—";
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<EnquiryStatus | "">("");

  useEffect(() => {
    fetchEnquiries()
      .then(setEnquiries)
      .catch((err) => {
        console.error(err);
        setError("Could not load enquiries.");
      });
  }, []);

  async function changeStatus(e: Enquiry, status: EnquiryStatus) {
    setError("");
    try {
      await setEnquiryStatus(e.id, status);
      setEnquiries((list) => list?.map((x) => (x.id === e.id ? { ...x, status } : x)) ?? null);
    } catch (err) {
      console.error(err);
      setError("Could not update the enquiry status.");
    }
  }

  async function remove(e: Enquiry) {
    if (!confirm(`Delete the enquiry from ${e.name}? This cannot be undone.`)) return;
    setError("");
    try {
      await deleteEnquiry(e);
      setEnquiries((list) => list?.filter((x) => x.id !== e.id) ?? null);
    } catch (err) {
      console.error(err);
      setError("Could not delete the enquiry.");
    }
  }

  async function openAttachment(e: Enquiry) {
    if (!e.attachment) return;
    // Open the tab synchronously so pop-up blockers allow it, then point it at the file.
    const tab = window.open("", "_blank");
    try {
      const url = await attachmentUrl(e.attachment.path);
      if (tab) tab.location.href = url;
      else window.location.href = url;
    } catch (err) {
      tab?.close();
      console.error(err);
      setError("Could not open the attachment.");
    }
  }

  if (!enquiries && !error) return <Spinner label="Loading enquiries…" />;

  const list = (enquiries ?? []).filter((e) => !filter || e.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="font-serif text-3xl font-semibold">Enquiries</h1>
        <div className="flex flex-wrap gap-2">
          {[{ id: "" as const, label: "All" }, ...STATUSES].map((s) => {
            const count = (enquiries ?? []).filter((e) => !s.id || e.status === s.id).length;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilter(s.id)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                  filter === s.id ? "border-brand bg-brand text-white" : "border-line bg-white text-ink"
                }`}
              >
                {s.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {list.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-16 text-center text-muted">
          No enquiries {filter ? "with this status" : "yet"}.
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((e) => {
            const status = STATUSES.find((s) => s.id === e.status) ?? STATUSES[0];
            const waNumber = normalizePhone(e.phone);
            return (
              <article key={e.id} className="rounded-xl border border-line bg-white p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{e.name}</h2>
                      {e.company && <span className="text-sm text-muted">· {e.company}</span>}
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.style}`}>{status.label}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {formatDate(e.createdAt)}
                      {e.city && ` · ${e.city}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      className="input w-auto py-1.5"
                      value={e.status}
                      onChange={(ev) => changeStatus(e, ev.target.value as EnquiryStatus)}
                      aria-label="Status"
                    >
                      {STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => remove(e)} className="px-2 text-sm font-semibold text-red-600 hover:underline">
                      Delete
                    </button>
                  </div>
                </div>

                <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {e.productInterest && (
                    <div>
                      <dt className="inline text-muted">Product: </dt>
                      <dd className="inline font-medium text-ink">{e.productInterest}</dd>
                    </div>
                  )}
                  {e.quantity && (
                    <div>
                      <dt className="inline text-muted">Quantity: </dt>
                      <dd className="inline font-medium text-ink">{e.quantity}</dd>
                    </div>
                  )}
                </dl>
                <p className="mt-3 rounded-md bg-cream p-4 text-sm leading-relaxed whitespace-pre-line text-ink">{e.message}</p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                  <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 text-brand hover:underline">
                    <PhoneIcon width={16} height={16} /> {e.phone}
                  </a>
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-whatsapp hover:underline"
                    >
                      <WhatsAppIcon width={16} height={16} /> WhatsApp
                    </a>
                  )}
                  {e.email && (
                    <a href={`mailto:${e.email}`} className="flex items-center gap-1.5 text-brand hover:underline">
                      <MailIcon width={16} height={16} /> {e.email}
                    </a>
                  )}
                  {e.attachment && (
                    <button type="button" onClick={() => openAttachment(e)} className="flex items-center gap-1.5 text-brand hover:underline">
                      <FileIcon width={16} height={16} /> {e.attachment.name}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

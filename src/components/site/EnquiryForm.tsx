"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import {
  ATTACHMENT_ACCEPT,
  ALLOWED_ATTACHMENT_TYPES,
  MAX_ATTACHMENT_BYTES,
  submitEnquiry,
  type EnquiryInput,
} from "@/lib/enquiries";
import { CheckIcon, FileIcon, UploadIcon } from "@/components/icons";

const EMPTY: EnquiryInput = {
  name: "",
  company: "",
  phone: "",
  email: "",
  city: "",
  productInterest: "",
  quantity: "",
  message: "",
};

export function EnquiryForm() {
  const params = useSearchParams();
  const [form, setForm] = useState<EnquiryInput>({
    ...EMPTY,
    productInterest: params.get("product") ?? "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const update =
    (key: keyof EnquiryInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  function pickFile(f: File | null) {
    setError("");
    if (!f) return setFile(null);
    if (f.size > MAX_ATTACHMENT_BYTES) {
      setError("The file must be smaller than 10 MB.");
      return;
    }
    if (!ALLOWED_ATTACHMENT_TYPES.includes(f.type)) {
      setError("Please upload a PDF, image (JPG/PNG/WebP), Word, Excel, CSV or text file.");
      return;
    }
    setFile(f);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const trimmed = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim()]),
    ) as unknown as EnquiryInput;
    if (!trimmed.name || !trimmed.phone || !trimmed.message) {
      setError("Please fill in your name, phone number and requirement.");
      return;
    }
    if (trimmed.phone.replace(/\D/g, "").length < 6) {
      setError("Please enter a valid phone number.");
      return;
    }
    setStatus("sending");
    try {
      await submitEnquiry(trimmed, file);
      setStatus("sent");
      setForm(EMPTY);
      setFile(null);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error && !("code" in err)
          ? err.message
          : "Sorry, we couldn't send your enquiry. Please try again or contact us on WhatsApp.",
      );
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
          <CheckIcon />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">Thank you!</h2>
        <p className="mt-2 text-muted">
          Your requirement has been received. Our team will contact you shortly.
        </p>
        <button type="button" className="btn-outline mt-6" onClick={() => setStatus("idle")}>
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" required>
          <input className="input" value={form.name} onChange={update("name")} maxLength={120} autoComplete="name" required />
        </Field>
        <Field label="Company / Institution">
          <input className="input" value={form.company} onChange={update("company")} maxLength={200} autoComplete="organization" />
        </Field>
        <Field label="Phone / WhatsApp" required>
          <input className="input" type="tel" value={form.phone} onChange={update("phone")} maxLength={30} autoComplete="tel" required />
        </Field>
        <Field label="Email">
          <input className="input" type="email" value={form.email} onChange={update("email")} maxLength={200} autoComplete="email" />
        </Field>
        <Field label="City">
          <input className="input" value={form.city} onChange={update("city")} maxLength={120} autoComplete="address-level2" />
        </Field>
        <Field label="Approx. quantity">
          <input className="input" value={form.quantity} onChange={update("quantity")} maxLength={200} placeholder="e.g. 500 pieces" />
        </Field>
      </div>
      <Field label="Product of interest">
        <input
          className="input"
          value={form.productInterest}
          onChange={update("productInterest")}
          maxLength={300}
          placeholder="e.g. White bath towels, hospital bedsheets"
        />
      </Field>
      <Field label="Your requirement" required>
        <textarea
          className="input min-h-36"
          value={form.message}
          onChange={update("message")}
          maxLength={5000}
          placeholder="Size, GSM, weight, material, colour, branding, packing, delivery location and timeline…"
          required
        />
      </Field>

      <div>
        <p className="label">Attach a file (optional)</p>
        <div
          className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-line bg-cream px-6 py-8 text-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pickFile(e.dataTransfer.files?.[0] ?? null);
          }}
        >
          {file ? (
            <div className="flex items-center gap-3 text-sm">
              <FileIcon className="text-brand" />
              <span className="font-medium text-ink">{file.name}</span>
              <span className="text-muted">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
              <button
                type="button"
                className="font-semibold text-red-600 hover:underline"
                onClick={() => {
                  setFile(null);
                  if (fileInput.current) fileInput.current.value = "";
                }}
              >
                Remove
              </button>
            </div>
          ) : (
            <>
              <UploadIcon className="text-muted" width={28} height={28} />
              <p className="mt-2 text-sm text-ink">
                Drag a file here or{" "}
                <button
                  type="button"
                  className="font-semibold text-brand hover:underline"
                  onClick={() => fileInput.current?.click()}
                >
                  browse
                </button>
              </p>
              <p className="mt-1 text-xs text-muted">PDF, JPG, PNG, Word, Excel, CSV · up to 10 MB</p>
            </>
          )}
          <input
            ref={fileInput}
            type="file"
            accept={ATTACHMENT_ACCEPT}
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button type="submit" className="btn-primary w-full py-3 text-base sm:w-auto" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Submit Requirement"}
      </button>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
    </label>
  );
}

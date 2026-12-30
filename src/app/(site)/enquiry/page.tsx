import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/site/EnquiryForm";

export const metadata: Metadata = {
  title: "Custom Requirements",
  description: "Send your towel or hospital bedsheet requirement to Kirti Textiles.",
};

const STEPS = [
  "Tell us the product, size, GSM, weight, colour and quantity you need.",
  "Attach a specification sheet, sample photo or purchase order if you have one.",
  "Our team reviews your requirement and contacts you with details.",
];

export default function EnquiryPage() {
  return (
    <>
      <section className="border-b border-line bg-cream">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow">Custom Requirements</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Send your requirement</h1>
          <p className="mt-4 max-w-2xl text-muted">
            Looking for a specific towel or bedsheet for your business or institution? Share the
            details below and we will get back to you.
          </p>
        </div>
      </section>
      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_20rem]">
        <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
          <Suspense fallback={<div className="h-[40rem]" />}>
            <EnquiryForm />
          </Suspense>
        </div>
        <aside>
          <h2 className="font-serif text-xl font-semibold">How it works</h2>
          <ol className="mt-5 space-y-5">
            {STEPS.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-muted">{step}</p>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}

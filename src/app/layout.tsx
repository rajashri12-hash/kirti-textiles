import type { Metadata } from "next";
import { Anek_Latin, Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
// Used by the redesigned home page; the width axis is needed for headings.
const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: {
    default: "Kirti Textiles | Towels & Hospital Bedsheets Manufacturer",
    template: "%s | Kirti Textiles",
  },
  description:
    "Kirti Textiles manufactures and supplies towels and hospital bedsheets for wholesale and institutional buyers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} ${anek.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}

import type { SectionId, StockStatus } from "./catalog";

export interface ProductImage {
  url: string;
  /** Storage path, used to delete the file when the image is removed. */
  path: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  section: SectionId;
  categories: string[];
  shortDescription: string;
  description: string;
  images: ProductImage[];
  sizes: string[];
  /** Weight in grams. Kept separate from GSM. */
  weightGrams: number | null;
  gsm: number | null;
  material: string;
  colours: string[];
  stockStatus: StockStatus;
  moq: string;
  /** Extra rows for the Additional Information table. */
  specs: ProductSpec[];
  active: boolean;
  featured: boolean;
  createdAt: number | null;
  updatedAt: number | null;
}

export type ProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;

export interface EnquiryAttachment {
  path: string;
  name: string;
  size: number;
  contentType: string;
}

export type EnquiryStatus = "new" | "contacted" | "closed";

export interface Enquiry {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  productInterest: string;
  quantity: string;
  message: string;
  attachment: EnquiryAttachment | null;
  status: EnquiryStatus;
  createdAt: number | null;
}

export interface SiteSettings {
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  businessHours: string;
}

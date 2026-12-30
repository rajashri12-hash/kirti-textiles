import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "./firebase";
import type { Enquiry, EnquiryAttachment, EnquiryStatus } from "./types";

const enquiriesCol = collection(db, "enquiries");

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

// Must stay in sync with storage.rules.
export const ALLOWED_ATTACHMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/csv",
];

export const ATTACHMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt,.csv";

export interface EnquiryInput {
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  productInterest: string;
  quantity: string;
  message: string;
}

export async function submitEnquiry(input: EnquiryInput, file: File | null): Promise<void> {
  const enquiryRef = doc(enquiriesCol);
  let attachment: EnquiryAttachment | null = null;

  if (file) {
    if (file.size > MAX_ATTACHMENT_BYTES) throw new Error("The file must be smaller than 10 MB.");
    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      throw new Error("Please upload a PDF, image, Word, Excel, CSV or text file.");
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100);
    const path = `enquiries/${enquiryRef.id}/${safeName}`;
    await uploadBytes(ref(storage, path), file, { contentType: file.type });
    attachment = { path, name: file.name.slice(0, 200), size: file.size, contentType: file.type };
  }

  const data: Record<string, unknown> = {
    ...input,
    status: "new",
    createdAt: serverTimestamp(),
  };
  if (attachment) data.attachment = attachment;
  await setDoc(enquiryRef, data);
}

export async function fetchEnquiries(): Promise<Enquiry[]> {
  const snap = await getDocs(query(enquiriesCol, orderBy("createdAt", "desc")));
  return snap.docs.map((d) => {
    const v = d.data();
    return {
      id: d.id,
      name: v.name ?? "",
      company: v.company ?? "",
      phone: v.phone ?? "",
      email: v.email ?? "",
      city: v.city ?? "",
      productInterest: v.productInterest ?? "",
      quantity: v.quantity ?? "",
      message: v.message ?? "",
      attachment: v.attachment ?? null,
      status: v.status ?? "new",
      createdAt: v.createdAt instanceof Timestamp ? v.createdAt.toMillis() : null,
    };
  });
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await updateDoc(doc(enquiriesCol, id), { status });
}

export async function deleteEnquiry(enquiry: Enquiry): Promise<void> {
  await deleteDoc(doc(enquiriesCol, enquiry.id));
  if (enquiry.attachment) {
    await deleteObject(ref(storage, enquiry.attachment.path)).catch(() => undefined);
  }
}

export function attachmentUrl(path: string): Promise<string> {
  return getDownloadURL(ref(storage, path));
}

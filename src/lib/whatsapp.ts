import type { Product } from "./types";
import { categoryLabel, getSection } from "./catalog";
import { towelGsms, towelSizes, type TowelProduct, type TowelVariant } from "./towelRange";

export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function productEnquiryMessage(product: Product, pageUrl: string): string {
  const section = getSection(product.section)?.label ?? "";
  const cats = product.categories.map(categoryLabel).join(", ");
  const lines = [
    "Hello Kirti Textiles,",
    "",
    "I would like to enquire about this product:",
    `*${product.name}*`,
    `Range: ${[section, cats].filter(Boolean).join(" – ")}`,
  ];
  if (product.sizes.length) lines.push(`Sizes: ${product.sizes.join(", ")}`);
  if (product.gsm) lines.push(`GSM: ${product.gsm}`);
  if (product.weightGrams) lines.push(`Weight: ${product.weightGrams} g`);
  lines.push(
    `Link: ${pageUrl}`,
    "",
    "Please share pricing, availability and minimum order quantity.",
    "",
    "Required quantity: ",
  );
  return lines.join("\n");
}

/** `selected`: the variant the buyer picked, if they narrowed it to one. */
export function towelEnquiryMessage(
  product: TowelProduct,
  pageUrl: string,
  selected?: TowelVariant | null,
): string {
  const lines = [
    "Hello Kirti Textiles,",
    "",
    "I would like to enquire about this product:",
    `*${product.name}* (${categoryLabel(product.category)})`,
  ];
  if (selected) {
    lines.push(
      `Code: ${selected.code}`,
      `Size: ${selected.size ?? "please advise"}`,
      `GSM: ${selected.gsm ?? "please advise"}`,
    );
  } else {
    const sizes = towelSizes(product);
    const gsms = towelGsms(product);
    lines.push(`Codes: ${product.variants.map((x) => x.code).join(", ")}`);
    if (sizes.length) lines.push(`Sizes: ${sizes.join(", ")}`);
    if (gsms.length) lines.push(`GSM: ${gsms.join(", ")}`);
  }
  if (product.colours?.length) lines.push(`Colour: ${product.colours.join(", ")}`);
  if (product.material) lines.push(`Material: ${product.material}`);
  if (product.design) lines.push(`Design: ${product.design}`);
  lines.push(
    `Link: ${pageUrl}`,
    "",
    "Please share pricing, availability and minimum order quantity.",
    "",
    "Required quantity: ",
  );
  return lines.join("\n");
}

export const GENERAL_ENQUIRY_MESSAGE =
  "Hello Kirti Textiles, I would like to know more about your towels and hospital bedsheets.";

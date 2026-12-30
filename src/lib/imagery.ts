// Presentation-only data for the public site: banner images and short
// descriptions for each section and category. Kept separate from catalog.ts
// so the product data structure used by the admin panel is unchanged.
// Images live in /public/images — replace a file (same name) to update it.

export interface Visual {
  image: string;
  /** Alt text for the image. */
  alt: string;
  description: string;
  /** CSS object-position used when the photo is cropped, e.g. "50% 30%". */
  position?: string;
}

export const SECTION_VISUALS: Record<string, Visual> = {
  towels: {
    image: "/images/towels-range.jpg",
    alt: "Soft cotton towels in muted tones folded on a wooden shelf",
    description:
      "Bath, hand, jacquard and pure cotton towels for hotels, hospitals, retailers and institutions.",
  },
  "hospital-bedsheets": {
    image: "/images/hospital-bedsheets.jpg",
    alt: "Hospital bed made up with clean white sheets in a bright ward",
    position: "45% 80%",
    description:
      "Durable, easy-care bedsheets made for hospitals, clinics and healthcare institutions.",
  },
};

export const CATEGORY_VISUALS: Record<string, Visual> = {
  "bath-towels": {
    image: "/images/bath-towels.jpg",
    alt: "Stack of folded bath towels in assorted colours beside rolled towels on a marble counter",
    position: "50% 60%",
    description:
      "Generous, absorbent bath towels in a range of sizes and GSMs for hotels, retail and bulk buyers.",
  },
  "hand-towels": {
    image: "/images/hand-towels.jpg",
    alt: "Cotton hand towels in assorted colours fanned out on a wooden shelf",
    position: "50% 65%",
    description:
      "Compact, quick-drying hand towels for washrooms, hospitality and everyday institutional use.",
  },
  "jacquard-towels": {
    image: "/images/jacquard-towels.jpg",
    alt: "Folded jacquard towels with woven patterns on a wooden stool",
    position: "50% 68%",
    description:
      "Towels with woven patterns and refined borders, suited to premium retail and corporate gifting.",
  },
  "cotton-towels": {
    image: "/images/cotton-towels.jpg",
    alt: "Folded and rolled 100% cotton towels with cotton bolls on a marble counter",
    position: "50% 62%",
    description:
      "Soft, breathable towels woven from 100% cotton for natural comfort and dependable absorbency.",
  },
  "white-towels": {
    image: "/images/white-towels.jpg",
    alt: "Stack of white towels in a wicker basket",
    position: "50% 55%",
    description:
      "Crisp white towels made to withstand frequent laundering in hotels, hospitals and spas.",
  },
  // No photos yet for these two; they use the general towels image.
  "bath-mats": {
    image: "/images/towels-range.jpg",
    alt: "Soft cotton towels folded on a wooden shelf",
    description: "Absorbent white bath mats for bathrooms in hotels, hospitals and homes.",
  },
  "handloom-towels": {
    image: "/images/towel-shelves.jpg",
    alt: "Rolled cotton towels on a wooden surface",
    description: "Handloom towels in lining stripes, checks and plain weaves.",
  },
  "striped-towels": {
    image: "/images/striped-towels.jpg",
    alt: "Folded striped towels in purple, teal and green",
    position: "50% 78%",
    description:
      "Yarn-dyed striped towels in classic and custom colourways for hotels, pools, spas and retail.",
  },
};

export const ALL_PRODUCTS_VISUAL: Visual = {
  image: "/images/towel-shelves.jpg",
  alt: "Rolled white cotton towels on a wooden surface",
  description: "",
};

export const HERO_VISUAL: Visual = {
  image: "/images/hero-towels.jpg",
  alt: "Shelves stocked with folded cotton towels in natural colours",
  description: "",
};

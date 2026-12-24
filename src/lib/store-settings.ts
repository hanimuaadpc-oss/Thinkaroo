// Editable storefront copy / seasonal campaign labels & per-product offer %
export interface SiteMessages {
  announcementBar: string;
  heroEyebrow: string;
  heroTitle: string;
  heroCta: string;
  section1Italic: string;
  section1Caps: string;
  section2Italic: string;
  section2Caps: string;
  section3Italic: string;
  section3Caps: string;
  section4Italic: string;
  section4Caps: string;
}

export const DEFAULT_SITE_MESSAGES: SiteMessages = {
  announcementBar:
    "Free shipping across India on orders over ₹699 · Thoughtfully packed for bright ideas",
  heroEyebrow: "INSTANTLY THOUGHTFUL",
  heroTitle: "Cute stationery for bright ideas",
  heroCta: "Shop now",
  section1Italic: "New season,",
  section1Caps: "NEW ARRIVALS",
  section2Italic: "Shop by",
  section2Caps: "CATEGORY",
  section3Italic: "Most loved,",
  section3Caps: "BESTSELLERS",
  section4Italic: "Wrapped with care,",
  section4Caps: "GIFT SETS",
};

export const DEMO_MESSAGES_KEY = "thinkaroo_demo_messages_v1";
export const DEMO_OFFERS_KEY = "thinkaroo_demo_offers_v1";

export function getDiscountedPricePaise(
  basePricePaise: number,
  discountPercent = 0
): number {
  if (!discountPercent || discountPercent <= 0) return basePricePaise;
  const clamped = Math.min(90, Math.max(0, discountPercent));
  return Math.round(basePricePaise * (1 - clamped / 100));
}

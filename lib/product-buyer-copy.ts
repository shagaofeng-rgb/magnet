import type { Locale } from "./i18n";

const englishBriefs: Readonly<Partial<Record<string, string>>> = {
  "a978ccc9-0bc7-4625-acf9-1fa5ee760114": "The RCYD uses a permanent magnetic system and continuous self-cleaning to remove tramp iron from conveyor-fed material. Share belt width, speed, feed depth and mounting clearance to check the fit.",
  "a60ad150-fa6d-4c5c-ac6f-6a48cc861cf5": "Assess this belt high-gradient separator for your mineral feed. Share the particle-size range, magnetic response, wet or dry feed condition and the product streams you need.",
  "cbbcf51c-30c3-45fc-a105-50650197fa89": "Review the CBZ rotary magnetic separator for your process stream. Include the material, particle size, flow rate, operating temperature and connection dimensions in your enquiry.",
  "4bdb0b3b-79f7-4734-a906-5708d7917359": "Review the GLS separator for the target metal fraction in your recycling stream. Share the feed composition, particle sizes, belt width, belt speed and throughput.",
};

export function productBuyerBrief(productId: string, locale: Locale) {
  return locale === "en" ? englishBriefs[productId] : undefined;
}

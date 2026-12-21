import { OFFER_CONDITIONS, type OfferCondition } from "@/lib/condition";

/** How each tier reads to a seller choosing it. Buyers get their own wording
 *  (CONDITION_FOR_BUYERS in src/lib/condition.ts). */
const SELLER_WORDING: Record<OfferCondition, string> = {
  New: "A pristine, unread copy straight from the publisher. It has absolutely zero defects, no shelf wear, and crisp, sharp edges.",
  "Like New":
    "An unread or flawless copy that shows only minor signs of long-term storage or handling. This is the correct tier for unsold warehouse stock with faint scuffs or minor shelf wear.",
  "Very Good":
    "A carefully handled book that has been read but remains clean and structurally tight. It can have small cosmetic flaws like a tiny spine crease, a remainder mark, or slight page yellowing.",
  Good: "A well-read copy that is fully intact but shows obvious signs of wear. It may have a creased cover, moderate corner curling, or minor handwritten notes and highlighting.",
  Acceptable:
    "A heavily worn copy that is still fully readable. It can feature significant aesthetic damage, such as a torn dust jacket, heavy annotations, water stains, or a warped spine.",
};

export const INVENTORY_CONDITIONS = OFFER_CONDITIONS.map((value) => ({
  value,
  description: SELLER_WORDING[value],
}));

export type InventoryCondition = OfferCondition;

export const INVENTORY_CONDITION_VALUES: readonly OfferCondition[] = OFFER_CONDITIONS;

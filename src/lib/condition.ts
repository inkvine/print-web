/**
 * A copy's condition. The API keeps the same list (OFFER_CONDITIONS in
 * app/store_inventory/listing.py); change both together. Sellers see their own wording
 * for each tier (src/app/seller/lib/inventory-condition.ts); this is the buyer's.
 */
export const OFFER_CONDITIONS = ["New", "Like New", "Very Good", "Good", "Acceptable"] as const;

export type OfferCondition = (typeof OFFER_CONDITIONS)[number];

export function isOfferCondition(value: string | null | undefined): value is OfferCondition {
  return (OFFER_CONDITIONS as readonly string[]).includes(value ?? "");
}

/** Best first: New is 0. A copy with no known condition sorts last. */
export function conditionRank(condition: string | null | undefined): number {
  return isOfferCondition(condition) ? OFFER_CONDITIONS.indexOf(condition) : OFFER_CONDITIONS.length;
}

export type ConditionGroup = "NEW" | "USED";

export function conditionGroup(condition: string | null | undefined): ConditionGroup {
  return condition === "New" ? "NEW" : "USED";
}

/** One line for buyers, shown under the condition. */
export const CONDITION_FOR_BUYERS: Record<OfferCondition, string> = {
  New: "Unread, straight from the publisher.",
  "Like New": "Unread or barely handled; at most faint shelf wear.",
  "Very Good": "Read, but clean and tight; small cosmetic flaws at most.",
  Good: "Well read and intact; visible wear, maybe some notes.",
  Acceptable: "Heavily worn but readable; may have damage or markings.",
};

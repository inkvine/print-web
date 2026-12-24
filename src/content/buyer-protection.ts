/**
 * What every order is covered by, in the words the storefront uses for it: the book page's
 * box and the home page's strip. They follow /how-it-works, /refunds and /delivery (and the
 * numbers in src/content/policies); change them together.
 */
export const BUYER_PROTECTION = {
  /** Only stores with a verified business can sell (app/store/readiness.py). */
  verifiedStores: "Every store is verified.",
  paidOnArrival: "We pay the store only after your books arrive.",
  cancelFree: "Cancel free until it ships.",
  sentInSevenDays: "Not sent within 7 days of paying? Full refund.",
  reportProblems: "Something wrong? Report it within 4 days of delivery.",
} as const;

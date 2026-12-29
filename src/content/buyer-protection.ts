/**
 * What every order is covered by, in the words the storefront uses for it: the book page's
 * box and the home page's key facts. They follow /how-it-works, /refunds and /delivery (and
 * the numbers in src/content/policies); change them together.
 */
export const BUYER_PROTECTION = {
  /** Only stores with a verified business can sell (app/store/readiness.py). */
  verifiedStores: "Every store is verified.",
  paidOnArrival: "We pay the store only after your books arrive.",
  cancelFree: "Cancel free until it ships.",
  sentInSevenDays: "Not sent within 7 days of paying? Full refund.",
  reportProblems: "Something wrong? Report it within 4 days of delivery.",
} as const;

/**
 * Where each fact is set out in full: a policy page and the section's heading anchor
 * (src/app/(customer)/(policies)/policy-page.tsx makes it from the heading). Rename a
 * heading and its anchor here too.
 */
export const BUYER_PROTECTION_SOURCES = {
  verifiedStores: { label: "Verified stores", href: "/how-it-works#1-choose-your-books" },
  paidOnArrival: { label: "When the store is paid", href: "/how-it-works#6-the-store-is-paid" },
  cancelFree: { label: "Cancelling", href: "/refunds#1-cancelling-before-it-ships" },
  sentInSevenDays: { label: "Late orders", href: "/delivery#4-late-orders" },
  reportProblems: { label: "Reporting a problem", href: "/refunds#3-reporting-a-problem" },
} as const satisfies Record<keyof typeof BUYER_PROTECTION, { label: string; href: string }>;

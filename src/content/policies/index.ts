/**
 * The public documents on the customer site: what a customer, a merchant or a
 * payment provider's reviewer reads to learn how Inkvine works.
 *
 * Each text is Markdown in its own module. It's kept in a module rather than a
 * .md file so it ships inside the server bundle: the pages render per request,
 * because the storefront header reads the session. {{tokens}} are filled from
 * src/lib/business.ts when a page renders.
 *
 * The texts state the payment flow Flutterwave reviews at go-live:
 * - sent or collected by day 7 after payment, or else cancelled and refunded;
 * - once sent, treated as delivered by day 7, or day 10 when it goes to another
 *   state than the store's;
 * - 4 days to report a problem after delivery (2 once the customer confirms);
 * - reports decided within 3 days, or else refunded;
 * - the store paid by day 11 (14 to another state), or 3 days later with a report.
 * Change a number here and in the API settings together (FULFILLMENT_SHIP_BY_DAYS,
 * FULFILLMENT_DELIVER_BY_DAYS, _OTHER_STATE, ESCROW_RELEASE_DAYS, DISPUTE_DECIDE_DAYS).
 */

import about from "./about";
import delivery from "./delivery";
import howItWorks from "./how-it-works";
import merchantTerms from "./merchant-terms";
import privacy from "./privacy";
import refunds from "./refunds";
import sell from "./sell";
import terms from "./terms";

/** A legal text shows its version and effective date; a guide doesn't. */
export type PolicyKind = "policy" | "guide";

export interface PolicyDoc {
  path: string;
  title: string;
  description: string;
  kind: PolicyKind;
  version: string;
  body: string;
}

export const POLICIES = {
  about: {
    path: "/about",
    title: "About Inkvine",
    description: "Who runs Inkvine and how the marketplace works.",
    kind: "guide",
    version: "1.0",
    body: about,
  },
  howItWorks: {
    path: "/how-it-works",
    title: "How buying works",
    description:
      "From checkout to delivery: when you pay, when the store is paid, and what to do if something goes wrong.",
    kind: "guide",
    version: "1.0",
    body: howItWorks,
  },
  delivery: {
    path: "/delivery",
    title: "Delivery Policy",
    description: "Who delivers your books, what it costs, how long it takes, and what happens if it's late.",
    kind: "policy",
    version: "1.0",
    body: delivery,
  },
  refunds: {
    path: "/refunds",
    title: "Refund & Returns Policy",
    description: "Cancelling an order, reporting a problem, and how refunds are paid.",
    kind: "policy",
    version: "1.0",
    body: refunds,
  },
  terms: {
    path: "/terms",
    title: "Terms of Use",
    description: "The terms for using Inkvine and buying books from its stores.",
    kind: "policy",
    version: "1.0",
    body: terms,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Notice",
    description: "What personal data Inkvine collects, why, who it's shared with, and your rights.",
    kind: "policy",
    version: "1.0",
    body: privacy,
  },
  sell: {
    path: "/sell",
    title: "Sell on Inkvine",
    description: "Who can sell, what it costs, and when stores are paid.",
    kind: "guide",
    version: "1.0",
    body: sell,
  },
  merchantTerms: {
    path: "/merchant-terms",
    title: "Merchant Terms",
    description:
      "The agreement between Inkvine Commerce and the merchants who run stores on Inkvine.",
    kind: "policy",
    version: "1.0",
    body: merchantTerms,
  },
} as const satisfies Record<string, PolicyDoc>;

export type PolicySlug = keyof typeof POLICIES;

/** Paths of the documents, for routes, links and the sitemap. */
export const POLICY_PATHS = {
  about: POLICIES.about.path,
  howItWorks: POLICIES.howItWorks.path,
  delivery: POLICIES.delivery.path,
  refunds: POLICIES.refunds.path,
  terms: POLICIES.terms.path,
  privacy: POLICIES.privacy.path,
  sell: POLICIES.sell.path,
  merchantTerms: POLICIES.merchantTerms.path,
} as const;

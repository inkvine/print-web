import type { DisputeReason } from "@customer/api";

export const DISPUTE_REASON_LABELS: Record<DisputeReason, string> = {
  NOT_RECEIVED: "It didn't arrive",
  DAMAGED: "It arrived damaged",
  WRONG_ITEM: "I got the wrong book",
  NOT_AS_DESCRIBED: "It isn't as described",
  OTHER: "Something else",
};

/** The order a customer sees reasons in. */
export const DISPUTE_REASONS = Object.keys(DISPUTE_REASON_LABELS) as DisputeReason[];

/** Platform staff only (MANAGE_SELLERS): refunds the escrow job gave up on, or never heard back about. */

export type RefundReason = "CANCELLED" | "DISPUTE" | "SOLD_OUT" | "DUPLICATE" | "WRONG_AMOUNT";

export type StuckRefund = {
  id: string;
  reason: RefundReason;
  requestedBy: "CUSTOMER" | "SELLER" | "SYSTEM" | "STAFF" | null;
  orderId: string;
  orderReference: string;
  /** Null when a whole charge is refunded because it paid for nothing. */
  storeOrderId: string | null;
  storeName: string | null;
  amount: string;
  currency: string;
  /** Our tx_ref, and Flutterwave's transaction id: how to find the charge in their dashboard. */
  paymentReference: string;
  providerChargeId: string | null;
  /** CLAWBACK: taking the store's share back. REFUND: giving the customer their money. */
  step: "CLAWBACK" | "REFUND";
  /** REFUSED: stopped after too many refusals. NO_ANSWER: may have gone through. */
  stuckBecause: "REFUSED" | "NO_ANSWER";
  attempts: number;
  error: string | null;
  since: string;
};

export type RefundAction = "RETRY" | "DONE";

export type RefundActionResult = {
  refunded: boolean;
  /** Still stuck after a retry: what Flutterwave said. */
  error: string | null;
};

export function readStuckRefunds() {
  return "/admin/refunds";
}

/** DONE needs a note saying how it was done (e.g. the bank transfer). */
export function resolveStuckRefund(id: string, payload: { action: RefundAction; note?: string }) {
  return {
    endpoint: `/admin/refunds/${id}/resolve`,
    method: "POST" as const,
    body: payload,
  };
}

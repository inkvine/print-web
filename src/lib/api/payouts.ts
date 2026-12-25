/** Platform staff only (MANAGE_SELLERS): store payouts the escrow job stopped on. */

export type StuckPayout = {
  /** The escrow hold. */
  id: string;
  orderId: string;
  orderReference: string;
  storeOrderId: string;
  storeName: string;
  /** The store's share. */
  amount: string;
  currency: string;
  /** FAILED: refused or failed too many times. REFERENCE_USED: a transfer with this
   *  reference exists and may have paid. */
  stuckBecause: "FAILED" | "REFERENCE_USED";
  failures: number;
  error: string | null;
  /** The last transfer, to find it in Flutterwave's dashboard. */
  reference: string | null;
  providerTransferId: string | null;
  /** The account the store is paid into now; null if it has none. */
  accountName: string | null;
  accountLast4: string | null;
  bankCode: string | null;
  since: string;
};

export type PayoutAction = "RETRY" | "DONE";

export type PayoutActionResult = {
  /** DONE: marked paid. */
  released: boolean;
  /** RETRY: Flutterwave accepted the transfer; it's paid once confirmed. */
  sent: boolean;
  /** RETRY refused again: what Flutterwave said. */
  error: string | null;
};

export function readStuckPayouts() {
  return "/admin/payouts";
}

/** DONE needs a note saying how the store was paid (e.g. the bank transfer). */
export function resolveStuckPayout(id: string, payload: { action: PayoutAction; note?: string }) {
  return {
    endpoint: `/admin/payouts/${id}/resolve`,
    method: "POST" as const,
    body: payload,
  };
}

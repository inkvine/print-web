import { buildRelativeUrl } from "./core";
import { ReadParams, buildQueryParams } from "./types";

/**
 * Where one order's payout is:
 * AWAITING_DELIVERY not delivered yet; paid 4 days after it is.
 * IN_WINDOW delivered; the customer can report a problem until expectedAt.
 * DUE the window is over; paid on the next payout run.
 * DISPUTED held while a reported problem is decided.
 * PAYING sent to the bank, not confirmed yet.
 * PAID paid (paidAt, transferReference).
 * STUCK the transfer keeps failing (error): check the payout account.
 * REFUNDED the customer was refunded, so there's nothing to pay.
 */
export type StorePayoutStatus =
  | "AWAITING_DELIVERY"
  | "IN_WINDOW"
  | "DUE"
  | "DISPUTED"
  | "PAYING"
  | "PAID"
  | "STUCK"
  | "REFUNDED";

export type StorePayout = {
  /** The escrow hold. */
  id: string;
  storeOrderId: string;
  orderReference: string;
  /** What the customer paid for the store's part, the commission, and the store's share. */
  orderTotal: string;
  commission: string;
  amount: string;
  currency: string;
  status: StorePayoutStatus;
  /** When it's expected: the end of the window, or for one not delivered yet, the latest. */
  expectedAt: string | null;
  paidAt: string | null;
  /** The transfer's reference, to find it on a bank statement. */
  transferReference: string | null;
  /** STUCK: what the bank or Flutterwave last said. */
  error: string | null;
  orderedAt: string;
};

export type StorePayoutSummary = {
  currency: string;
  /** Not paid yet: waiting for delivery, in the window, disputed or being paid. */
  held: string;
  dueNext7Days: string;
  paidLast30Days: string;
  /** Transfers that keep failing. */
  stuck: number;
};

export function readStorePayouts(params?: ReadParams) {
  return buildRelativeUrl("/payouts", buildQueryParams(params));
}

export function readStorePayoutSummary() {
  return buildRelativeUrl("/payouts/summary");
}

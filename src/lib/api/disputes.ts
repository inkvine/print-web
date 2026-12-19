import type { DisputeReason } from "@customer/api";
import { generateUrl } from "./core";

/** Platform staff only (MANAGE_SELLERS): open disputes, and deciding them. */

export type DisputedItem = {
  title: string;
  quantity: number;
};

export type StaffDispute = {
  id: string;
  reason: DisputeReason;
  /** The customer's own words; always there for OTHER. */
  details: string | null;
  openedAt: string;
  orderId: string;
  orderReference: string;
  customerName: string;
  customerEmail: string;
  storeOrderId: string;
  storeName: string;
  /** The store owner's email, to ask their side. */
  storeEmail: string | null;
  /** What a refund gives back: the store's part of the order, delivery included. */
  amount: string;
  currency: string;
  items: DisputedItem[];
  fulfillmentType: "DELIVERY" | "PICKUP" | null;
  storeOrderStatus: string;
  escrowStatus: string | null;
  carrier: string | null;
  trackingReference: string | null;
  shippedAt: string | null;
  /** When it was delivered or collected, which opened the dispute window. */
  completedAt: string | null;
  /** Who said it was delivered; null for pickup. */
  deliveredConfirmedBy: string | null;
};

export type DisputeDecision = "REFUND" | "RELEASE";

export const DISPUTES_PAGE_SIZE = 20;

export function readOpenDisputes(page: number) {
  return generateUrl("/admin/disputes", { page, size: DISPUTES_PAGE_SIZE });
}

export function resolveDispute(id: string, payload: { action: DisputeDecision; note: string }) {
  return {
    endpoint: `/admin/disputes/${id}/resolve`,
    method: "POST" as const,
    body: payload,
  };
}

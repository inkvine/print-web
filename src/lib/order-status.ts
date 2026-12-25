import type { OrderFulfillmentStatus } from "@/lib/api/order";

const DELIVERY_ONLY_STATUSES = new Set<OrderFulfillmentStatus>([
  "SHIPPED",
  "DELIVERED",
]);

const PICKUP_ONLY_STATUSES = new Set<OrderFulfillmentStatus>([
  "READY_FOR_PICKUP",
  "PICKED_UP",
]);

export const STORE_ORDER_NEXT_STATUSES: Record<
  string,
  OrderFulfillmentStatus[]
> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  ACTIVE: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "READY_FOR_PICKUP", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  READY_FOR_PICKUP: ["PICKED_UP"],
  PICKED_UP: [],
  CANCELLED: [],
};

export function nextOrderStatuses(
  current: string,
  fulfillmentType = "DELIVERY",
): OrderFulfillmentStatus[] {
  const normalizedFulfillment = fulfillmentType.trim().toUpperCase();
  const options =
    STORE_ORDER_NEXT_STATUSES[current.trim().toUpperCase()] ?? [];

  return options.filter((status) => {
    if (DELIVERY_ONLY_STATUSES.has(status)) {
      return normalizedFulfillment === "DELIVERY";
    }
    if (PICKUP_ONLY_STATUSES.has(status)) {
      return normalizedFulfillment === "PICKUP";
    }
    return true;
  });
}

export function isOrderAwaitingPayment(paymentStatus?: string): boolean {
  return paymentStatus?.trim().toUpperCase() === "PENDING";
}

/** Seller may advance fulfillment only once the order is paid. A refund to another store
 *  (PARTIALLY_REFUNDED) doesn't stop this one, as in the API. */
export function canSellerFulfillOrder(paymentStatus?: string): boolean {
  const normalized = paymentStatus?.trim().toUpperCase();
  return normalized === "PAID" || normalized === "PARTIALLY_REFUNDED";
}

export function canUpdateOrderStatus(
  current: string,
  fulfillmentType = "DELIVERY",
  paymentStatus?: string,
): boolean {
  if (!canSellerFulfillOrder(paymentStatus)) {
    return false;
  }
  return nextOrderStatuses(current, fulfillmentType).length > 0;
}

export function getSellerPaymentStatusBadgeLabel(
  paymentStatus: string,
): string | undefined {
  if (paymentStatus.trim().toUpperCase() === "PENDING") {
    return "Awaiting payment";
  }
  return undefined;
}

export function getSellerPaymentBlockedMessage(paymentStatus?: string): string | null {
  const normalized = paymentStatus?.trim().toUpperCase();
  if (normalized === "PENDING") {
    return "This order is awaiting customer payment. Fulfillment updates are disabled until payment is complete.";
  }
  if (normalized === "REFUNDED") {
    return "Payment was refunded. Fulfillment updates are disabled.";
  }
  if (!canSellerFulfillOrder(paymentStatus)) {
    return "Payment is not complete. Fulfillment updates are disabled.";
  }
  return null;
}

export const CUSTOMER_CANCELLABLE_ORDER_STATUSES = new Set([
  "PLACED",
  "CONFIRMED",
]);

export function canCustomerCancelOrder(status: string): boolean {
  return CUSTOMER_CANCELLABLE_ORDER_STATUSES.has(status.trim().toUpperCase());
}

export function getCustomerCancelConfirmDescription(
  paymentStatus?: string,
): string {
  if (isOrderAwaitingPayment(paymentStatus)) {
    return "This unpaid order will be cancelled. No payment has been taken.";
  }
  if (paymentStatus === "PAID" || paymentStatus === "PARTIALLY_REFUNDED") {
    return "You'll get back what you paid, to the card or account you paid with. This can't be undone.";
  }
  return "This can't be undone.";
}

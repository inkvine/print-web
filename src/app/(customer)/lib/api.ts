import { apiFetch } from "@/lib/api";
import { buildRelativeUrl } from "@/lib/api/core";
export { formatPrice } from "@/lib/format-price";
import { ReadParams, buildQueryParams } from "@/lib/api/types";
import type { OrderShipment } from "@/lib/api/order";
import type { WorkTitle } from "@/lib/api/work-title";
import type { BaseResponse } from "@/lib/model";

export type CatalogWork = {
  id: string;
  title: WorkTitle;
  images: string[];
  description: string | null;
  language?: string | null;
  authors?: { id: string; name: string }[];
  genres?: { id: string; name: string }[];
  seriesMemberships?: { id: string; title: string; seriesNumber?: string | null }[];
  containedIn?: { id: string; title: string }[];
};

export function readWorks(params?: { page?: number; size?: number; search?: string }) {
  return buildRelativeUrl("/works", params);
}

export function readWorkById(id: string) {
  return buildRelativeUrl(`/works/${id}`);
}

export function formatOfferConfig(config: { [key: string]: string }): string {
  const values = Object.values(config).filter(Boolean);
  if (!values.length) return "—";
  return values.join(" · ");
}

export type VariantKey = "language" | "productForm" | "signed" | "condition" | "volumeNumber" | "edition";
/** For each variant, offer ids by value. Null when there's nothing to choose:
 *  every offer has the same value, or none has one. */
export type VariantsConfig = {
  [K in VariantKey]?: {
    [key: string]: string[];
  } | null;
};

export type StoreRef = {
  id: string;
  name: string;
};

export type PublicOffer = {
  id: string;
  store: StoreRef;
  work: {
    id: string;
    title: string;
    images?: string[] | null;
    authors?: { id: string; name?: string | null }[];
  };
  publication: {
    id: string;
    language: string | null;
    productForm: string;
    volumeNumber: number | null;
    edition: string | null;
    title: string | null;
    images: string[];
  };
  price: number;
  currency: string;
  stock: number;
  images?: string[] | null;
  description: string | null;
  condition?: string | null;
  signed?: boolean | null;
};

export type PublicStoreWork = {
  work: {
    id: string;
    title: string;
    images?: string[] | null;
    authors?: { id: string; name?: string | null }[];
  };
  minPrice?: number | null;
  totalStock: number;
  offerCount: number;
  isAvailable: boolean;
};

export type PublicWorkOfferSummary = {
  workId: string;
  store: StoreRef;
  offerCount: number;
  minPrice?: number | null;
  totalStock: number;
};

export type PublicStoreOffer = PublicWorkOfferSummary & {
  offers: PublicOffer[];
  variants: VariantsConfig;
};

export type PublicStoreProfile = {
  id: string;
  name: string;
  description?: string | null;
  logo?: string | null;
};

export function readOffers(
  workId: string,
  params?: ReadParams & { exclude_id?: string },
) {
  const query = buildQueryParams(params);
  if (params?.exclude_id) query.exclude_id = params.exclude_id;
  return buildRelativeUrl(`/works/${workId}/offers`);

}

export function readPublicStoreWorks(
  storeId: string,
  params?: ReadParams,
) {
  return buildRelativeUrl(
    `/stores/${storeId}/works`,
    buildQueryParams(params),
  );
}

export function readPublicStoreProfile(storeId: string) {
  return buildRelativeUrl(`/stores/${storeId}/public`);
}

export function readStoreOffers(work_id: string, store_id: string) {
  return buildRelativeUrl(`/works/${work_id}/stores/${store_id}/offers`);
}

export type OrderItem = {
  id: string;
  orderId: string;
  storeOrderId: string;
  storeInventoryId: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  discountApplied?: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  bookTitle: string;
  image: string | null;
  storeName: string;
  authorNames: string[];
  /** What a dispute can be opened for on this item now; empty if nothing. */
  disputeReasons: DisputeReason[];
};

export type OrderFulfillmentAddress = {
  fulfillmentType: string;
  recipientName: string;
  addressLabel?: string | null;
  phoneNumber?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode?: string | null;
  countryCode: string;
};

export type OrderPaymentStatus =
  | "NONE"
  | "PENDING"
  | "PAID"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type StoreOrder = {
  id: string;
  orderId: string;
  storeId: string;
  storeName: string;
  /** Items plus delivery. */
  totalAmount: number;
  deliveryFeeAmount?: number;
  status: string;
  /** Delivered by then, as the seller promised. Not shipped by then, it can be cancelled; shipped
   *  but not arrived, it can be reported missing. */
  fulfillBy?: string | null;
  /** Set once it's late: still not shipped (or ready) by then, it's cancelled and refunded. */
  autoCancelAt?: string | null;
  shipment?: OrderShipment | null;
  /** Paid for and not yet delivered or collected (whatever the seller recorded), or marked
   *  delivered by the seller and not yet confirmed. */
  canConfirmDelivery?: boolean;
  /** PENDING until Flutterwave accepts the refund, then SENT; the bank takes days longer. */
  refundStatus?: "PENDING" | "SENT" | null;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  userId: string;
  reference: string;
  currency: string;
  totalAmount: number;
  status: string;
  paymentStatus: OrderPaymentStatus;
  fulfillmentAddress?: OrderFulfillmentAddress | null;
  storeOrders?: StoreOrder[];
  createdAt: string;
};

export type OrderDetail = Order & {
  items: OrderItem[];
};

export type DisputeStatus = "OPEN" | "RESOLVED_REFUND" | "RESOLVED_RELEASE";

export type DisputeReason =
  | "NOT_RECEIVED"
  | "DAMAGED"
  | "WRONG_ITEM"
  | "NOT_AS_DESCRIBED"
  | "OTHER";

export type OrderDispute = {
  id: string;
  orderId: string;
  storeOrderId: string;
  reason: DisputeReason;
  /** The customer's own words; always there for OTHER. */
  details?: string | null;
  disputeStatus: DisputeStatus;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OrderDisputeCreatePayload = {
  reason: DisputeReason;
  /** Required for OTHER. */
  details?: string;
  itemIds: string[];
};

export type OrderQuotePayload = {
  fulfillmentType?: "DELIVERY" | "PICKUP";
  shippingAddressId?: string;
  pickupLocationId?: string;
  items: OrderItemCreatePayload[];
};

export type OrderCreatePayload = OrderQuotePayload & {
  reference: string;
  /** Items plus delivery, as quoted; the API refuses the order if it no longer matches. */
  totalAmount: number;
};

export type StoreQuote = {
  storeId: string;
  storeName: string;
  itemsAmount: number;
  deliveryFeeAmount: number;
  deliveryZoneName?: string | null;
  estimatedDaysMin?: number | null;
  estimatedDaysMax?: number | null;
  /** Why this store can't deliver there; the order can't be placed while any store has one. */
  unavailableReason?: string | null;
};

export type OrderQuote = {
  currency: string;
  itemsAmount: number;
  deliveryFeeAmount: number;
  totalAmount: number;
  stores: StoreQuote[];
};

export type OrderItemCreatePayload = {
  storeInventoryId: string;
  quantity: number;
  unitPrice: number;
  discountApplied?: number | null;
};

export function readOrderById(id: string) {
  return buildRelativeUrl(`/orders/${id}`);
}

export function readCustomerOrders(params?: { page?: number; size?: number; search?: string }) {
  return buildRelativeUrl("/orders", buildQueryParams(params));
}

export async function quoteOrder(payload: OrderQuotePayload) {
  return apiFetch<BaseResponse<OrderQuote>>("/orders/quote", {
    method: "POST",
    body: payload,
  });
}

export async function createOrder(payload: OrderCreatePayload) {
  return apiFetch<BaseResponse<OrderDetail>>("/orders", {
    method: "POST",
    body: payload,
  });
}

export async function confirmDelivery(orderId: string, storeOrderId: string) {
  return apiFetch<void>(
    `/orders/${orderId}/store-orders/${storeOrderId}/confirm-delivery`,
    { method: "POST" },
  );
}

/** Cancel one store's part before it ships, say because it's late; the rest carries on. */
export async function cancelStoreOrder(orderId: string, storeOrderId: string) {
  return apiFetch<void>(`/orders/${orderId}/store-orders/${storeOrderId}/cancel`, {
    method: "POST",
  });
}

export async function cancelOrder(id: string) {
  return apiFetch<void>(`/orders/${id}/cancel`, {
    method: "POST",
  });
}

export function readOrderDisputes(orderId: string) {
  return buildRelativeUrl(`/orders/${orderId}/disputes`);
}

export async function openOrderDispute(
  orderId: string,
  payload: OrderDisputeCreatePayload,
) {
  return apiFetch<BaseResponse<OrderDispute[]>>(
    `/orders/${orderId}/disputes`,
    {
      method: "POST",
      body: payload,
    },
  );
}


export type PaymentInitiatePayload = {
  checkoutType?: "STANDARD";
  redirectUrl: string;
};

export type PaymentInitiateResponse = {
  paymentId: string;
  reference: string;
  amount: number;
  currency: string;
  checkoutType: string;
  providerChargeId?: string | null;
  checkoutUrl?: string | null;
};

/**
 * Null when the order turns out to be paid already (409): an earlier checkout went
 * through, and the backend has just settled it.
 */
export async function initiateOrderPayment(
  orderId: string,
  payload: PaymentInitiatePayload,
) {
  return apiFetch<BaseResponse<PaymentInitiateResponse> | null>(
    `/orders/${orderId}/payments`,
    {
      method: "POST",
      body: payload,
      silentStatuses: [409],
    },
  );
}

export type PaymentVerifyResponse = {
  paymentStatus: OrderPaymentStatus;
};

/** Back from Flutterwave: the backend checks the order's checkouts now, not when the webhook comes. */
export async function verifyOrderPayment(orderId: string) {
  return apiFetch<BaseResponse<PaymentVerifyResponse>>(
    `/orders/${orderId}/payments/verify`,
    { method: "POST" },
  );
}

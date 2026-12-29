import { buildRelativeUrl } from "./core";
import { ReadParams, buildQueryParams } from "./types";

export type StoreOrderItem = {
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
  image?: string | null;
  authorNames: string[];
};

export type OrderSummaryItemPreview = {
  id: string;
  /** The store's parcel it's in; the orders list names each parcel's books. */
  storeOrderId?: string | null;
  bookTitle: string;
  image?: string | null;
  quantity: number;
};

export type OrderFulfillmentAddress = {
  fulfillmentType: string;
  recipientName: string;
  addressLabel?: string | null;
  phoneNumber?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  lga?: string | null;
  state: string;
  postalCode?: string | null;
  countryCode: string;
};

export type OrderSummary = {
  id: string;
  reference: string;
  currency: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  itemCount: number;
  previewItems: OrderSummaryItemPreview[];
  storeOrders?: Array<{
    id: string;
    orderId: string;
    storeId: string;
    storeName: string;
    status: string;
  }>;
  createdAt: string;
  updatedAt: string;
};

export type StoreOrderSummary = {
  id: string;
  orderId: string;
  reference: string;
  currency: string;
  status: string;
  paymentStatus: string;
  /** Items plus delivery. */
  totalAmount: number;
  deliveryFeeAmount?: number;
  /** Ship (or make ready for pickup) by then; after that the customer can cancel for a refund. */
  fulfillBy?: string | null;
  /** Still not shipped (or collected) by then, it's cancelled and refunded. */
  autoCancelAt?: string | null;
  /** Shipped but not marked delivered by then, it counts as delivered. Null for pickup. */
  deliverBy?: string | null;
  itemCount: number;
  previewItems: OrderSummaryItemPreview[];
  storeId: string;
  storeName: string;
  fulfillmentAddress?: OrderFulfillmentAddress | null;
  createdAt: string;
};

/** How a delivery order is being delivered. Sellers deliver their own orders for now. */
export type OrderShipment = {
  fulfilledBy: "SELLER" | "PLATFORM";
  /** The zone and delivery window the customer was quoted; empty on orders from before zones. */
  deliveryZoneName?: string | null;
  estimatedDaysMin?: number | null;
  estimatedDaysMax?: number | null;
  carrier?: string | null;
  trackingReference?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  /** Who said it arrived: the customer, the seller, or support settling a dispute. */
  deliveredConfirmedBy?: "CUSTOMER" | "SELLER" | "SYSTEM" | null;
};

/** The customer's latest report about the store's part, as the store sees it. */
export type StoreOrderDispute = {
  reason: "NOT_RECEIVED" | "DAMAGED" | "WRONG_ITEM" | "NOT_AS_DESCRIBED" | "OTHER";
  /** The customer's own words. */
  details: string | null;
  disputeStatus: "OPEN" | "RESOLVED_REFUND" | "RESOLVED_RELEASE";
  /** Why it was decided that way, as the customer was told. */
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
};

export type StoreOrderDetail = StoreOrderSummary & {
  items: StoreOrderItem[];
  shipment?: OrderShipment | null;
  dispute?: StoreOrderDispute | null;
};

export type OrderFulfillmentStatus =
  | "PLACED"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "READY_FOR_PICKUP"
  | "PICKED_UP"
  | "CANCELLED";

export function readStoreOrders(params?: ReadParams) {
  return buildRelativeUrl("/store-orders", buildQueryParams(params));
}

export function readStoreOrderById(id: string) {
  return buildRelativeUrl(`/store-orders/${id}`);
}

/** Required when marking an order SHIPPED; the tracking reference is optional. */
export type ShippingDetails = {
  carrier: string;
  trackingReference?: string | null;
};

export function updateStoreOrderStatus(
  id: string,
  status: OrderFulfillmentStatus,
  shipping?: ShippingDetails,
) {
  return {
    endpoint: `/store-orders/${id}/status`,
    method: "PATCH" as const,
    body: { status, ...shipping },
  };
}

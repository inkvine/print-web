import { buildRelativeUrl } from "./core";
import { ReadParams, buildQueryParams } from "./types";

export type SellerOrderItem = {
  id: string;
  orderId: string;
  sellerOrderId: string;
  sellerInventoryId: string;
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
  sellerOrders?: Array<{
    id: string;
    orderId: string;
    sellerId: string;
    sellerName: string;
    status: string;
  }>;
  createdAt: string;
  updatedAt: string;
};

export type SellerOrderSummary = {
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
  /** Set once the seller is told it's late: still not shipped (or ready) by then, it's cancelled and refunded. */
  autoCancelAt?: string | null;
  itemCount: number;
  previewItems: OrderSummaryItemPreview[];
  sellerId: string;
  sellerName: string;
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

export type SellerOrderDetail = SellerOrderSummary & {
  items: SellerOrderItem[];
  shipment?: OrderShipment | null;
};

export type OrderFulfillmentStatus =
  | "PLACED"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "READY_FOR_PICKUP"
  | "PICKED_UP"
  | "CANCELLED";

export function readSellerOrders(params?: ReadParams) {
  return buildRelativeUrl("/seller-orders", buildQueryParams(params));
}

export function readSellerOrderById(id: string) {
  return buildRelativeUrl(`/seller-orders/${id}`);
}

/** Required when marking an order SHIPPED; the tracking reference is optional. */
export type ShippingDetails = {
  carrier: string;
  trackingReference?: string | null;
};

export function updateSellerOrderStatus(
  id: string,
  status: OrderFulfillmentStatus,
  shipping?: ShippingDetails,
) {
  return {
    endpoint: `/seller-orders/${id}/status`,
    method: "PATCH" as const,
    body: { status, ...shipping },
  };
}

import { buildRelativeUrl } from "./core";
import { ReadParams, buildQueryParams } from "./types";

export type SellerOrderItem = {
  id: string;
  order_id: string;
  seller_order_id: string;
  seller_inventory_id: string;
  quantity: number;
  unit_price: number;
  currency: string;
  discount_applied?: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  book_title: string;
  image?: string | null;
  author_names: string[];
};

export type OrderSummaryItemPreview = {
  id: string;
  book_title: string;
  image?: string | null;
  quantity: number;
};

export type OrderFulfillmentAddress = {
  fulfillment_type: string;
  recipient_name: string;
  address_label?: string | null;
  phone_number?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  lga?: string | null;
  state: string;
  postal_code?: string | null;
  country_code: string;
};

export type OrderSummary = {
  id: string;
  reference: string;
  currency: string;
  status: string;
  payment_status: string;
  total_amount: number;
  item_count: number;
  preview_items: OrderSummaryItemPreview[];
  seller_orders?: Array<{
    id: string;
    order_id: string;
    seller_id: string;
    seller_name: string;
    status: string;
  }>;
  created_at: string;
  updated_at: string;
};

export type SellerOrderSummary = {
  id: string;
  order_id: string;
  reference: string;
  currency: string;
  status: string;
  payment_status: string;
  /** Items plus delivery. */
  total_amount: number;
  delivery_fee_amount?: number;
  item_count: number;
  preview_items: OrderSummaryItemPreview[];
  seller_id: string;
  seller_name: string;
  fulfillment_address?: OrderFulfillmentAddress | null;
  created_at: string;
};

/** How a delivery order is being delivered. Sellers deliver their own orders for now. */
export type OrderShipment = {
  fulfilled_by: "SELLER" | "PLATFORM";
  /** The zone and delivery window the customer was quoted; empty on orders from before zones. */
  delivery_zone_name?: string | null;
  estimated_days_min?: number | null;
  estimated_days_max?: number | null;
  carrier?: string | null;
  tracking_reference?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  delivered_confirmed_by?: string | null;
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
  tracking_reference?: string | null;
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

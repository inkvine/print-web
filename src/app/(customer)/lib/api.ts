import { apiFetch } from "@/lib/api";
import { buildRelativeUrl } from "@/lib/api/core";
export { formatPrice } from "@/lib/format-price";
import { ReadParams, buildQueryParams } from "@/lib/api/types";
import type { OrderShipment } from "@/lib/api/order";
import type { WorkTitle } from "@/lib/api/work-title";
import type { ConditionGroup } from "@/lib/condition";
import type { BaseResponse, PaginatedResponse } from "@/lib/model";

export type CatalogWork = {
  id: string;
  title: WorkTitle;
  images: string[];
  description: string | null;
  language?: string | null;
  publishedYear?: number | null;
  authors?: CatalogWorkAuthor[];
  genres?: { id: string; name: string }[];
  seriesMemberships?: { id: string; title: string; seriesNumber?: string | null }[];
  containedIn?: { id: string; title: string }[];
};

export type ShelfSort = "listed" | "price" | "title";

/** GET /works/for-sale. Only books with a copy customers can buy now. */
export type WorksForSaleParams = {
  search?: string;
  /** A genre id; its sub-genres are included. */
  genre?: string;
  condition?: ConditionGroup;
  /** A productForm, e.g. PAPERBACK. */
  format?: string;
  /** Naira, inclusive. */
  minPrice?: number;
  /** Naira, exclusive. */
  maxPrice?: number;
  sort?: ShelfSort;
  /** False skips the counts, when only the books are needed. */
  facets?: boolean;
  page?: number;
  size?: number;
};

export function readWorksForSale(params: WorksForSaleParams = {}) {
  return buildRelativeUrl("/works/for-sale", {
    search: params.search,
    genre: params.genre,
    condition: params.condition,
    format: params.format,
    min_price: params.minPrice,
    max_price: params.maxPrice,
    sort: params.sort === "listed" ? undefined : params.sort,
    facets: params.facets === false ? "false" : undefined,
    page: params.page,
    size: params.size,
  });
}

/** A book for sale, as the filters see it: `price` (a Decimal string) is the lowest among the
 *  copies the condition and format filters allow; `copies`, `conditions` and `formats` count
 *  those copies. */
export type ShelfWork = {
  id: string;
  /** The display title. */
  title: string;
  images: string[];
  authors: { name: string; role: string }[];
  /** The work's genres, its own order; the card shows the first. Absent from an API that
   *  doesn't send them yet. */
  genres?: { id: string; name: string }[];
  price: string;
  copies: number;
  conditions: ConditionGroup[];
  formats: string[];
  /** Pages in its editions, for how thick the card draws the book. Absent from an API that
   *  doesn't send it yet. */
  pages?: number | null;
};

export type FacetCount = { value: string; count: number };

export type GenreFacet = { id: string; name: string; parentId?: string | null; count: number };

/** Naira as Decimal strings: from (inclusive) and up to (exclusive); null is open. */
export type PriceBand = { min?: string | null; max?: string | null; count: number };

/** What choosing each value would give: each counts with every filter but its own. */
export type ShelfFacets = {
  genres: GenreFacet[];
  conditions: FacetCount[];
  formats: FacetCount[];
  prices: PriceBand[];
};

export type ShelfResponse = PaginatedResponse<ShelfWork> & {
  /** Absent when asked for none. */
  facets?: ShelfFacets | null;
};

/** A store with books customers can buy now (GET /stores/for-sale). */
export type StoreForSale = {
  id: string;
  name: string;
  logo?: string | null;
  memberSince?: string | null;
  ordersCompleted: number;
  /** Books with a copy for sale. */
  books: number;
};

/** Most orders completed first, then most books; at most 24. */
export function readStoresForSale(size?: number) {
  return buildRelativeUrl("/stores/for-sale", { size });
}

export function readWorkById(id: string) {
  return buildRelativeUrl(`/works/${id}`);
}

/** A contributor; `id` is absent for a name staff haven't matched to an author yet. */
export type CatalogWorkAuthor = {
  id?: string | null;
  name?: string | null;
  role?: string | null;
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

export type PublicStoreProfile = {
  id: string;
  name: string;
  description?: string | null;
  logo?: string | null;
};

export type DeliverToPlace = { state: string; lga: string };

/** What the store charges to deliver an order to the chosen place, and how long it takes. */
export type OfferDelivery = {
  feeAmount: string;
  minDays?: number | null;
  maxDays?: number | null;
};

/** One copy for sale. Prices are Decimal strings. */
export type OfferCopy = {
  id: string;
  storeId: string;
  publicationId: string;
  price: string;
  currency: string;
  stock: number;
  condition?: string | null;
  signed: boolean;
  /** The store's own words on this copy. */
  notes?: string | null;
  /** The store's photos of this copy; the edition's cover is on its publication. */
  photos: string[];
};

export type OfferStore = {
  id: string;
  name: string;
  logo?: string | null;
  memberSince?: string | null;
  ordersCompleted: number;
  /** With a place chosen: null when the store doesn't deliver there. */
  delivery?: OfferDelivery | null;
};

export type OfferPublication = {
  id: string;
  title?: string | null;
  productForm: string;
  language?: string | null;
  edition?: string | null;
  volumeNumber?: number | null;
  isbn13?: string | null;
  publisher?: string | null;
  imprint?: string | null;
  publishedDate?: string | null;
  pageCount?: number | null;
  images: string[];
};

/** The copies customers can buy now, cheapest first; each store and edition once. */
export type WorkOffers = {
  workId: string;
  deliverTo: DeliverToPlace | null;
  offers: OfferCopy[];
  stores: OfferStore[];
  publications: OfferPublication[];
};

export function readWorkOffers(workId: string, place?: DeliverToPlace | null) {
  return buildRelativeUrl(
    `/works/${workId}/offers`,
    place ? { state: place.state, lga: place.lga } : undefined,
  );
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
  /** Still not shipped (or collected) by then, it's cancelled and refunded. */
  autoCancelAt?: string | null;
  /** Shipped but not marked delivered by then, it counts as delivered. Null for pickup. */
  deliverBy?: string | null;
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
  /** Why it was decided that way; the store sees it too. */
  resolutionNote?: string | null;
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

/** The cart priced to a state and LGA, before an address is chosen (POST /orders/estimate,
 *  open to anyone). */
export type OrderEstimatePayload = {
  state: string;
  lga: string;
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

/** The cart's cost with each store's delivery fee to a place: the same answer as
 *  `quoteOrder` for an address there. Null, with no toast, when it's refused (a book sold
 *  since it was added): the cart says so in place. */
export async function estimateOrder(payload: OrderEstimatePayload) {
  return apiFetch<BaseResponse<OrderQuote> | null>("/orders/estimate", {
    method: "POST",
    body: payload,
    silentStatuses: [422],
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

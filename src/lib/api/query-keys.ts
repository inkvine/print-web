/** TanStack Query key factories — keep keys semantic, not URL strings. */

export const storeInventoryKeys = {
  all: ["store-inventory"] as const,
};

export const scanStationKeys = {
  all: ["scan-stations"] as const,
};

export const accessGrantKeys = {
  all: ["access-grants"] as const,
  staff: (openOnly: boolean) =>
    [...accessGrantKeys.all, "staff", openOnly] as const,
  store: () => [...accessGrantKeys.all, "store"] as const,
  stores: (search: string) =>
    [...accessGrantKeys.all, "stores", search] as const,
};

export const legalEntityKeys = {
  current: ["legal-entity", "current"] as const,
};

export const payoutAccountKeys = {
  all: ["payout-accounts"] as const,
  current: () => [...payoutAccountKeys.all, "current"] as const,
  list: () => [...payoutAccountKeys.all, "list"] as const,
  banks: ["banks"] as const,
};

export const kycKeys = {
  queue: ["kyc", "queue"] as const,
};

export const disputeKeys = {
  open: ["disputes", "open"] as const,
  openPage: (page: number) => ["disputes", "open", page] as const,
};

export const refundKeys = {
  stuck: ["refunds", "stuck"] as const,
};

export const payoutKeys = {
  stuck: ["payouts", "stuck"] as const,
};

export const balanceKeys = {
  platform: ["balance", "platform"] as const,
};

export const storePayoutKeys = {
  summary: ["store-payouts", "summary"] as const,
  listPage: (page: number) => ["store-payouts", "list", page] as const,
};

export const storeOrderKeys = {
  all: ["store-orders"] as const,
  allLists: ["store-orders", "list"] as const,
  listPage: (page: number) => [...storeOrderKeys.allLists, page] as const,
  detail: (id: string) => [...storeOrderKeys.all, "detail", id] as const,
};

export const deliveryZoneKeys = {
  all: ["delivery-zones"] as const,
};

/** Whether customers can see the session's store. Invalidate it after any change to
 *  verification, payout accounts or delivery zones. */
export const storeReadinessKeys = {
  current: ["store-readiness"] as const,
};

export const checkoutKeys = {
  allQuotes: ["checkout-quote"] as const,
  quote: (input: unknown) => [...checkoutKeys.allQuotes, input] as const,
  /** The cart priced to a place, before checkout. */
  estimate: (input: unknown) => ["cart-estimate", input] as const,
};

export const publicationKeys = {
  byWork: (workId: string) => ["publications", "work", workId] as const,
};

export const workKeys = {
  catalog: ["works-catalog"] as const,
  search: (query: string) => ["works-search", query] as const,
  /** Books for sale; `request` is the request without its page. */
  forSale: (request: string) => ["works-for-sale", request] as const,
};

export const bookKeys = {
  globalList: ["global-books"] as const,
  search: (query: string) => ["books-search", query] as const,
};

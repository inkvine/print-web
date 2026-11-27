/** TanStack Query key factories — keep keys semantic, not URL strings. */

export const sellerInventoryKeys = {
  all: ["seller-inventory"] as const,
};

export const scanStationKeys = {
  all: ["scan-stations"] as const,
};

export const accessGrantKeys = {
  all: ["access-grants"] as const,
  staff: (openOnly: boolean) =>
    [...accessGrantKeys.all, "staff", openOnly] as const,
  seller: () => [...accessGrantKeys.all, "seller"] as const,
  sellers: (search: string) =>
    [...accessGrantKeys.all, "sellers", search] as const,
};

export const sellerOrderKeys = {
  all: ["seller-orders"] as const,
  allLists: ["seller-orders", "list"] as const,
  listPage: (page: number) => [...sellerOrderKeys.allLists, page] as const,
  detail: (id: string) => [...sellerOrderKeys.all, "detail", id] as const,
};

export const deliveryZoneKeys = {
  all: ["delivery-zones"] as const,
};

export const checkoutKeys = {
  allQuotes: ["checkout-quote"] as const,
  quote: (input: unknown) => [...checkoutKeys.allQuotes, input] as const,
};

export const publicationKeys = {
  byWork: (workId: string) => ["publications", "work", workId] as const,
};

export const workKeys = {
  catalog: ["works-catalog"] as const,
  search: (query: string) => ["works-search", query] as const,
};

export const bookKeys = {
  globalList: ["global-books"] as const,
  search: (query: string) => ["books-search", query] as const,
};

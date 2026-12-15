export const STORE_BOOK_LISTING_STATUSES = [
  "DRAFT",
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
  "DELETED",
] as const;

export type StoreBookListingStatus =
  (typeof STORE_BOOK_LISTING_STATUSES)[number];

export const STORE_MUTABLE_LISTING_STATUSES = [
  "DRAFT",
  "ACTIVE",
  "INACTIVE",
] as const;

export type StoreMutableListingStatus =
  (typeof STORE_MUTABLE_LISTING_STATUSES)[number];

const LABELS: Record<StoreBookListingStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Live",
  INACTIVE: "Paused",
  SUSPENDED: "Suspended",
  DELETED: "Deleted",
};

const DESCRIPTIONS: Partial<Record<StoreBookListingStatus, string>> = {
  DRAFT:
    "Not published yet — customers cannot see or buy this offer. Only available before first go-live.",
  ACTIVE: "Live — visible when in stock",
  INACTIVE:
    "Paused — hidden from customers; use after the offer has been live at least once",
  SUSPENDED:
    "Hidden by platform — fix offer details here, then contact support or wait for review to go live again",
};

/** Seller-selectable statuses from the listing's current status. */
const STORE_LISTING_STATUS_TRANSITIONS: Record<
  StoreMutableListingStatus,
  readonly StoreMutableListingStatus[]
> = {
  DRAFT: ["DRAFT", "ACTIVE"],
  ACTIVE: ["ACTIVE", "INACTIVE"],
  INACTIVE: ["INACTIVE", "ACTIVE"],
};

export function allowedStoreListingStatuses(
  currentStatus: string,
): StoreMutableListingStatus[] {
  if (currentStatus in STORE_LISTING_STATUS_TRANSITIONS) {
    return [
      ...STORE_LISTING_STATUS_TRANSITIONS[
        currentStatus as StoreMutableListingStatus
      ],
    ];
  }
  if (isStoreMutableListingStatus(currentStatus)) {
    return [currentStatus];
  }
  return ["DRAFT"];
}

export function listingStatusLabel(status: string): string {
  return LABELS[status as StoreBookListingStatus] ?? status;
}

export function listingStatusDescription(status: string): string | undefined {
  return DESCRIPTIONS[status as StoreBookListingStatus];
}

export function isStoreMutableListingStatus(
  status: string,
): status is StoreMutableListingStatus {
  return (STORE_MUTABLE_LISTING_STATUSES as readonly string[]).includes(
    status,
  );
}

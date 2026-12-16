export type LegalEntityStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
export type EntityType = "INDIVIDUAL" | "BUSINESS";
export type IdentifierKind = "NIN" | "CAC";
/** The registry's answer for one number. UNCHECKED: no registry was asked; staff decide. */
export type IdentifierStatus = "FOUND" | "NOT_FOUND" | "INACTIVE" | "UNCHECKED";
/**
 * Why a PENDING merchant isn't verified yet. AWAITING_BANK_MATCH is the merchant's
 * own next step (a payout account in the registry's name); the rest wait for staff.
 */
export type ReviewReason = "AWAITING_BANK_MATCH" | "NAME_MISMATCH" | "DUPLICATE";

export type LegalEntityIdentifier = {
  kind: IdentifierKind;
  /** NIN only. The NIN itself is never returned. */
  last4: string | null;
  cacNumber: string | null;
  status: IdentifierStatus;
  /** Whose number it is, according to the registry. */
  registryName: string | null;
  checkedAt: string | null;
};

export type LegalEntity = {
  id: string;
  userId: string;
  entityType: EntityType | null;
  /** What the merchant calls themselves. Verification never matches against it. */
  legalName: string | null;
  status: LegalEntityStatus;
  reviewReason: ReviewReason | null;
  verifiedAt: string | null;
  identifiers: LegalEntityIdentifier[];
  createdAt: string;
  updatedAt: string;
};

export type LegalEntityPayload = {
  entityType?: EntityType;
  legalName?: string | null;
  nin?: string;
  cacNumber?: string;
};

/**
 * A person gives their NIN. A business gives its CAC number and the NIN of the
 * person running it. Matches the API.
 */
export const REQUIRED_IDENTIFIERS: Record<EntityType, IdentifierKind[]> = {
  INDIVIDUAL: ["NIN"],
  BUSINESS: ["CAC", "NIN"],
};

/** Whose registry name a payout account's bank name must match. Matches the API. */
const PAYOUT_NAME_IDENTIFIER: Record<EntityType, IdentifierKind> = {
  INDIVIDUAL: "NIN",
  BUSINESS: "CAC",
};

export const NIN_PATTERN = /^\d{11}$/;
/** The company type comes first: RC, BN, IT, LP or LLP, then the digits. */
export const CAC_NUMBER_PATTERN = /^(LLP|LP|RC|BN|IT)\d+$/;

/** "rc 123456" → "RC123456", as the API stores it. */
export function normalizeCacNumber(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function findIdentifier(
  entity: LegalEntity | null,
  kind: IdentifierKind,
): LegalEntityIdentifier | null {
  return entity?.identifiers.find((item) => item.kind === kind) ?? null;
}

/** The registry name payout accounts must be in. Null until a registry has answered. */
export function payoutName(entity: LegalEntity | null): string | null {
  if (!entity?.entityType) return null;
  return findIdentifier(entity, PAYOUT_NAME_IDENTIFIER[entity.entityType])?.registryName ?? null;
}

/**
 * Whether the API takes a payout account from this merchant: verified, or every
 * number found by the registry. Mirrors the API's own check.
 */
export function mayAddPayoutAccount(entity: LegalEntity | null): boolean {
  if (!entity) return false;
  if (entity.status === "VERIFIED") return true;
  if (entity.status !== "PENDING" || !entity.entityType) return false;
  return REQUIRED_IDENTIFIERS[entity.entityType].every(
    (kind) => findIdentifier(entity, kind)?.status === "FOUND",
  );
}

export function readCurrentLegalEntity() {
  return "/legal-entities";
}

export function createLegalEntity(payload: LegalEntityPayload) {
  return {
    endpoint: "/legal-entities",
    method: "POST" as const,
    body: payload,
  };
}

export function updateLegalEntity(id: string, payload: LegalEntityPayload) {
  return {
    endpoint: `/legal-entities/${id}`,
    method: "PATCH" as const,
    body: payload,
  };
}

import type {
  EntityType,
  LegalEntityIdentifier,
  LegalEntityStatus,
  ReviewReason,
} from "./legal-entity";
import type { PayoutAccountStatus } from "./payout-account";

/** Platform staff only (MANAGE_SELLERS): what the registries and banks couldn't settle. */

export type KycIdentifier = LegalEntityIdentifier & {
  /** Prembly's reference for the check, to look it up with them. */
  reference: string | null;
  /** Claimed by this merchant as verified. */
  verified: boolean;
};

export type KycAccount = {
  id: string;
  /** Null for the account shared by the merchant's stores. */
  storeId: string | null;
  storeName: string | null;
  bankCode: string;
  accountNumber: string;
  /** The bank's name for the account holder. */
  accountName: string;
  status: PayoutAccountStatus;
  createdAt: string;
};

export type KycEntity = {
  id: string;
  userId: string;
  entityType: EntityType | null;
  /** What the merchant calls themselves: a claim, never matched. */
  legalName: string | null;
  status: LegalEntityStatus;
  reviewReason: ReviewReason | null;
  /** The registry name payout accounts must match; null when there's none. */
  payoutName: string | null;
  identifiers: KycIdentifier[];
  storeNames: string[];
  /** Accounts in use, and those waiting for staff. */
  accounts: KycAccount[];
  updatedAt: string;
};

export type KycAccountReview = KycAccount & { legalEntity: KycEntity };

export type KycQueue = {
  /** PENDING merchants waiting for staff (not those still to add a payout account). */
  legalEntities: KycEntity[];
  /** PENDING_REVIEW accounts: the bank's name isn't the registry's. */
  payoutAccounts: KycAccountReview[];
};

export type LegalEntityReviewAction = "VERIFY" | "REJECT";
export type PayoutAccountReviewAction = "APPROVE" | "REJECT";

/** Every decision needs a note: it's kept for staff and auditors. */
export const REVIEW_NOTE_MAX = 512;

export function readKycQueue() {
  return "/admin/kyc";
}

export function reviewLegalEntity(
  id: string,
  payload: { action: LegalEntityReviewAction; note: string },
) {
  return {
    endpoint: `/admin/legal-entities/${id}/review`,
    method: "POST" as const,
    body: payload,
  };
}

export function reviewPayoutAccount(
  id: string,
  payload: { action: PayoutAccountReviewAction; note: string },
) {
  return {
    endpoint: `/admin/payout-accounts/${id}/review`,
    method: "POST" as const,
    body: payload,
  };
}

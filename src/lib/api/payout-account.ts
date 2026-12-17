import { buildRelativeUrl } from "./core";

export type Bank = {
  id: string;
  code: string;
  name: string;
};

/**
 * PENDING_REVIEW: the bank's name isn't the registry's name for the merchant, so
 * staff decide; it's never paid into meanwhile. SCHEDULED: accepted, and paid into
 * from activatesAt; its scope keeps its current account until then. REJECTED: staff
 * refused it. INACTIVE: replaced by a newer account in its scope, deactivated, or
 * cancelled before it was used (cancelledAt).
 */
export type PayoutAccountStatus =
  | "PENDING"
  | "PENDING_REVIEW"
  | "SCHEDULED"
  | "ACTIVE"
  | "FAILED"
  | "REJECTED"
  | "INACTIVE";

/** Not paid into yet, so the owner can still cancel it. */
export const WAITING_STATUSES: ReadonlySet<PayoutAccountStatus> = new Set([
  "PENDING_REVIEW",
  "SCHEDULED",
]);

/**
 * SHARED: paid into by every store of the merchant that has no account of its own.
 * STORE: only the store in the session.
 */
export type PayoutAccountScope = "SHARED" | "STORE";

export type PayoutAccount = {
  id: string;
  legalEntityId: string;
  /** The store this account is for; null for the account shared by the merchant's stores. */
  storeId: string | null;
  bankCode: string;
  accountNumber: string;
  /** The bank's name for the account holder. */
  accountName: string;
  /** Flutterwave payout subaccount reference (PSA…). Escrow wallet. */
  providerPayoutSubaccountId?: string | null;
  providerBarterId?: string | null;
  status: PayoutAccountStatus;
  /** The earliest it's paid into; a SCHEDULED account starts then. */
  activatesAt: string | null;
  activatedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BankAccountResolvePayload = {
  bankCode: string;
  accountNumber: string;
};

export type BankAccountResolveResult = {
  bankCode: string;
  accountNumber: string;
  accountName: string;
};

export type PayoutAccountCreatePayload = {
  bankCode: string;
  accountNumber: string;
  /** The bank's name the merchant was shown, confirming it's the account they meant. */
  accountName: string;
  scope: PayoutAccountScope;
  /** The owner's password again; only the owner changes payout accounts. */
  password: string;
};

/** What the emailed link cancelled: enough to recognise it. */
export type CancelledPayoutAccount = {
  accountName: string;
  accountNumberLast4: string;
  /** The store it was for; null for the account shared by the merchant's stores. */
  storeName: string | null;
};

export function readBanks(country = "NG") {
  return buildRelativeUrl("/banks", { country });
}

export function resolveBankAccount(payload: BankAccountResolvePayload) {
  return {
    endpoint: "/banks/account-resolve",
    method: "POST" as const,
    body: payload,
  };
}

export function readPayoutAccounts(params?: { page?: number; size?: number }) {
  return buildRelativeUrl("/payout-accounts", params);
}

export function readCurrentPayoutAccount() {
  return "/payout-accounts/current";
}

export function createPayoutAccount(payload: PayoutAccountCreatePayload) {
  return {
    endpoint: "/payout-accounts",
    method: "POST" as const,
    body: payload,
  };
}

/** The store's own ACTIVE account stops being used; the store falls back to the shared one. */
export function deactivatePayoutAccount(id: string) {
  return {
    endpoint: `/payout-accounts/${id}/deactivate`,
    method: "POST" as const,
  };
}

/** An account not in use yet (waiting for review or for its date) is cancelled. */
export function cancelPayoutAccount(id: string) {
  return {
    endpoint: `/payout-accounts/${id}/cancel`,
    method: "POST" as const,
  };
}

/**
 * The link emailed to the owner, no session needed: cancels the account if it isn't
 * in use yet and signs the owner out everywhere.
 */
export function cancelUnrecognizedPayoutAccount(token: string) {
  return {
    endpoint: "/payout-accounts/cancel-unrecognized",
    method: "POST" as const,
    body: { token },
  };
}

export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length <= 4) return accountNumber;
  return `•••• ${accountNumber.slice(-4)}`;
}

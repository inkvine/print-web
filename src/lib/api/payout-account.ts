import { buildRelativeUrl } from "./core";

export type Bank = {
  id: string;
  code: string;
  name: string;
};

/**
 * PENDING_REVIEW: the bank's name isn't the registry's name for the merchant, so
 * staff decide; it's never paid into meanwhile. REJECTED: staff refused it.
 * INACTIVE: replaced by a newer account in its scope, or deactivated.
 */
export type PayoutAccountStatus =
  | "PENDING"
  | "PENDING_REVIEW"
  | "ACTIVE"
  | "FAILED"
  | "REJECTED"
  | "INACTIVE";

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

/** A store's own account (or one waiting for review) stops being used; the row is kept. */
export function deactivatePayoutAccount(id: string) {
  return {
    endpoint: `/payout-accounts/${id}/deactivate`,
    method: "POST" as const,
  };
}

export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length <= 4) return accountNumber;
  return `•••• ${accountNumber.slice(-4)}`;
}

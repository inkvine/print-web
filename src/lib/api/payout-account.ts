import { buildRelativeUrl } from "./core";

export type Bank = {
  id: string;
  code: string;
  name: string;
};

export type PayoutAccount = {
  id: string;
  legalEntityId: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  /** Flutterwave payout subaccount reference (PSA…). Escrow wallet. */
  providerPayoutSubaccountId?: string | null;
  providerBarterId?: string | null;
  status: "PENDING" | "ACTIVE" | "FAILED" | "INACTIVE";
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
  accountName: string;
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

export function maskAccountNumber(accountNumber: string): string {
  if (accountNumber.length <= 4) return accountNumber;
  return `•••• ${accountNumber.slice(-4)}`;
}

/** Platform staff only (MANAGE_SELLERS): Inkvine's Flutterwave balance against what it owes. */

export type PlatformBalance = {
  currency: string;
  /** What can be spent or withdrawn now. */
  availableBalance: string;
  /** Also counts charges Flutterwave hasn't settled yet. */
  ledgerBalance: string;
  /** Open holds in full: each store's share and the commission, since a refund returns both. */
  held: string;
  /** Refunds not yet given back, stuck ones included. */
  refundsUnsent: string;
  owed: string;
  /** The most to withdraw in Flutterwave's dashboard: available less owed, never below 0. */
  withdrawable: string;
  /** How far the ledger balance is below what's owed: top up by this much. */
  shortfall: string;
};

export function readPlatformBalance() {
  return "/admin/balance";
}

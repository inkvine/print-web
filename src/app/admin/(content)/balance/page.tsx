"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { readPlatformBalance, type PlatformBalance } from "@/lib/api/balance";
import { balanceKeys } from "@/lib/api/query-keys";
import { formatPrice, toKobo } from "@/lib/format-price";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { BaseResponse } from "@/lib/model";

export default function AdminBalancePage() {
  const balance = useApiQuery<BaseResponse<PlatformBalance>>(
    balanceKeys.platform,
    readPlatformBalance(),
    // Flutterwave not answering is said on the page; no toast as well.
    { retry: false, fetchOptions: { silentStatuses: [503] } },
  );
  const data = balance.data?.data ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold">Balance</h1>
          <p className="max-w-prose text-sm text-muted-foreground">
            Customers&apos; payments wait in Inkvine&apos;s Flutterwave balance until each store
            is paid or the customer refunded. Withdraw no more than the withdrawable amount in
            Flutterwave&apos;s dashboard: anything beyond it is stores&apos; or customers&apos;
            money.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void balance.refetch()}
          disabled={balance.isFetching}
        >
          {balance.isFetching ? "Checking…" : "Check again"}
        </Button>
      </div>

      {balance.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : balance.error || !data ? (
        <p className="text-sm text-destructive">
          Couldn&apos;t get the balance from Flutterwave. Try again.
        </p>
      ) : (
        <BalanceDetails balance={data} />
      )}
    </div>
  );
}

function BalanceDetails({ balance }: { balance: PlatformBalance }) {
  const money = (amount: string) => formatPrice(amount, balance.currency);
  const short = toKobo(balance.shortfall) > 0;

  return (
    <div className="space-y-4">
      {short ? (
        <p className="rounded-md border border-destructive/40 p-3 text-sm text-destructive">
          The balance is {money(balance.shortfall)} short of what&apos;s owed. Top it up from
          Inkvine&apos;s own money in Flutterwave&apos;s dashboard. Chargebacks, fees or a
          withdrawal can cause this.
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Figure label="Withdrawable" value={money(balance.withdrawable)}>
          Available, less everything owed.
        </Figure>
        <Figure label="Owed" value={money(balance.owed)}>
          {money(balance.held)} held for stores&apos; orders, and {money(balance.refundsUnsent)}{" "}
          in refunds not yet sent.
        </Figure>
        <Figure label="Available" value={money(balance.availableBalance)}>
          What Flutterwave lets you spend or withdraw now.
        </Figure>
        <Figure label="Ledger balance" value={money(balance.ledgerBalance)}>
          Also counts payments Flutterwave hasn&apos;t settled yet.
        </Figure>
      </div>
    </div>
  );
}

function Figure({ label, value, children }: { label: string; value: string; children: ReactNode }) {
  return (
    <div className="space-y-1 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

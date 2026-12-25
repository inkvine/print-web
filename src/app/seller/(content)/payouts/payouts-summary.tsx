"use client";

import Link from "next/link";
import { readStorePayoutSummary, type StorePayoutSummary } from "@/lib/api/store-payouts";
import { storePayoutKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import { formatPrice } from "@/lib/format-price";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { BaseResponse } from "@/lib/model";
import { Skeleton } from "@/components/ui/skeleton";

export function PayoutsSummary() {
  const canRead = usePrivilege("READ_STORE");
  const summary = useApiQuery<BaseResponse<StorePayoutSummary>>(
    storePayoutKeys.summary,
    readStorePayoutSummary(),
    { enabled: canRead },
  );
  const data = summary.data?.data;

  if (!canRead) return null;
  if (summary.isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }
  if (!data) return null;

  const money = (amount: string) => formatPrice(amount, data.currency);
  return (
    <div className="space-y-3">
      {data.stuck > 0 ? (
        <p className="rounded-md border border-destructive/40 p-3 text-sm text-destructive">
          {data.stuck === 1 ? "A payout" : `${data.stuck} payouts`} couldn&apos;t be paid into your
          account. Check your payout account, or add another;{" "}
          {data.stuck === 1 ? "it's" : "they're"} sent again once it&apos;s in use.{" "}
          <Link href="/account" className="font-medium underline">
            Payout account
          </Link>
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Figure label="Held for you" value={money(data.held)}>
          Orders not paid out yet.
        </Figure>
        <Figure label="Due in the next 7 days" value={money(data.dueNext7Days)}>
          Delivered orders whose check period ends soon.
        </Figure>
        <Figure label="Paid in the last 30 days" value={money(data.paidLast30Days)}>
          Sent to your bank account.
        </Figure>
      </div>
    </div>
  );
}

function Figure({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{children}</p>
    </div>
  );
}

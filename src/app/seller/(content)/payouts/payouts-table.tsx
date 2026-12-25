"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";
import { readStorePayouts, type StorePayout } from "@/lib/api/store-payouts";
import { storePayoutKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import { formatPrice } from "@/lib/format-price";
import { PaginatedResponse } from "@/lib/model";
import { PAYOUT_STATUS, formatDay, payoutWhen } from "./payout-display";

const PAGE_SIZE = 20;

export function PayoutsTable() {
  const [page, setPage] = useState(1);
  const canRead = usePrivilege("READ_STORE");

  const query = useQuery<PaginatedResponse<StorePayout>>({
    queryKey: storePayoutKeys.listPage(page),
    queryFn: () => apiFetch(readStorePayouts({ page, size: PAGE_SIZE })),
    enabled: canRead,
  });

  const columns: ColumnDef<StorePayout>[] = [
    {
      accessorKey: "orderReference",
      header: "Order",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <Link
            href={`/orders/${row.original.storeOrderId}`}
            className="font-medium text-primary hover:underline"
          >
            {row.original.orderReference}
          </Link>
          <span className="text-xs text-muted-foreground">
            {formatDay(row.original.orderedAt)}
          </span>
        </div>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = PAYOUT_STATUS[row.original.status];
        return <Badge variant={status.variant}>{status.label}</Badge>;
      },
    },
    {
      id: "amount",
      header: "Your share",
      cell: ({ row }) => {
        const payout = row.original;
        return (
          <div className="flex flex-col">
            <span className="font-medium tabular-nums">
              {formatPrice(payout.amount, payout.currency)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatPrice(payout.orderTotal, payout.currency)} less{" "}
              {formatPrice(payout.commission, payout.currency)} commission
            </span>
          </div>
        );
      },
    },
    {
      id: "when",
      header: "Paid",
      cell: ({ row }) => {
        const payout = row.original;
        return (
          <div className="flex flex-col">
            <span>{payoutWhen(payout)}</span>
            {payout.transferReference ? (
              <span className="text-xs text-muted-foreground">
                Reference {payout.transferReference}
              </span>
            ) : null}
            {payout.status === "STUCK" ? (
              <span className="text-xs text-destructive">
                {payout.error ? `${payout.error}. ` : ""}
                <Link href="/account" className="underline">
                  Check your payout account
                </Link>
              </span>
            ) : null}
          </div>
        );
      },
    },
  ];

  if (!canRead) {
    return (
      <p className="text-sm text-muted-foreground">
        You don&apos;t have permission to view payouts.
      </p>
    );
  }

  return (
    <DataTable
      data={query.data?.data ?? []}
      columns={columns}
      meta={{}}
      isLoading={query.isLoading}
      totalPages={query.data?.pagination?.totalPages ?? 1}
      pageIndex={page - 1}
      pageSize={PAGE_SIZE}
      onPaginationChange={(updater) => {
        const next =
          typeof updater === "function"
            ? updater({ pageIndex: page - 1, pageSize: PAGE_SIZE })
            : updater;
        setPage(next.pageIndex + 1);
      }}
    />
  );
}

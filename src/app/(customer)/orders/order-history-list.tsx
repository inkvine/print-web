"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { OrderSummary, OrderSummaryItemPreview } from "@/lib/api/order";
import { formatPrice } from "@/lib/format-price";
import type { PaginatedResponse } from "@/lib/model";
import { cn } from "@/lib/utils";
import { readCustomerOrders } from "@customer/api";
import { sheetShape, tintFor } from "../brand";
import { LINK } from "../cart/cart-parts";
import { longDate, parcelStatusWords } from "./parcel-status";
import { OUTLINE_BUTTON } from "./[id]/parcel-actions";

type OrderRow = {
  key: string;
  items: OrderSummaryItemPreview[];
  status: string | null;
  storeName: string | null;
  cancelled: boolean;
};

/** A line for each store's parcel: its books, where it is, and the store, in that order, since
 *  people find an order by its books. Books the list doesn't place in a parcel get a line of
 *  their own; an order with no parcels, one line for everything. */
function orderRows(order: OrderSummary, paid: boolean): OrderRow[] {
  const parcels = order.storeOrders ?? [];
  const byParcel = new Map<string, OrderSummaryItemPreview[]>();
  const unplaced: OrderSummaryItemPreview[] = [];
  for (const item of order.previewItems) {
    if (
      item.storeOrderId &&
      parcels.some((parcel) => parcel.id === item.storeOrderId)
    ) {
      byParcel.set(item.storeOrderId, [
        ...(byParcel.get(item.storeOrderId) ?? []),
        item,
      ]);
    } else {
      unplaced.push(item);
    }
  }
  if (parcels.length === 0) {
    return [
      {
        key: order.id,
        items: unplaced,
        status: parcelStatusWords(order.status, paid),
        storeName: null,
        cancelled: order.status === "CANCELLED",
      },
    ];
  }
  const rows: OrderRow[] = parcels.map((parcel) => ({
    key: parcel.id,
    items: byParcel.get(parcel.id) ?? [],
    status: parcelStatusWords(parcel.status, paid),
    storeName: parcel.storeName,
    cancelled: parcel.status === "CANCELLED",
  }));
  if (unplaced.length > 0) {
    rows.unshift({
      key: `${order.id}-books`,
      items: unplaced,
      status: null,
      storeName: null,
      cancelled: false,
    });
  }
  return rows;
}

/** A parcel's covers, small: pictures help find a book, the titles beside them say it. */
function Covers({ items }: { items: OrderSummaryItemPreview[] }) {
  if (items.length === 0) return <span aria-hidden />;
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "cover aspect-[2/3] w-9",
            !item.image && tintFor(item.bookTitle),
          )}
        >
          {item.image ? (
            <img
              src={item.image}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <BookCoverFallback />
          )}
        </div>
      ))}
    </div>
  );
}

/** An order, as a receipt: when, how much and its number; then a line for each store's
 *  parcel, its books first. */
function OrderCard({ order }: { order: OrderSummary }) {
  const paid = order.paymentStatus !== "PENDING";
  const cancelled = order.status === "CANCELLED";
  const parcels = order.storeOrders ?? [];
  const rows = orderRows(order, paid);
  // Titles line up: the covers column is as wide as the line with the most covers (36px each,
  // 6px apart).
  const mostCovers = Math.max(...rows.map((row) => row.items.length));
  const coversWidth =
    mostCovers > 0 ? mostCovers * 36 + (mostCovers - 1) * 6 : 0;
  const more = Math.max(0, order.itemCount - order.previewItems.length);

  return (
    <article
      className={cn(
        "sheet flex flex-col gap-3.5 px-4 pb-4 pt-3.5 sm:px-6",
        sheetShape(order.id),
      )}
      aria-label={`Order placed ${longDate(order.createdAt)}`}
    >
      <div className="rule-double flex flex-wrap items-end justify-between gap-x-9 gap-y-2 pb-2.5">
        <dl className="flex flex-wrap gap-x-9 gap-y-2">
          <div>
            <dt className="typed-caption">Placed</dt>
            <dd className="text-[15px] font-semibold">
              {longDate(order.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="typed-caption">Total</dt>
            <dd className="text-[15px] font-semibold tabular-nums">
              {formatPrice(order.totalAmount, order.currency)}
            </dd>
          </div>
          <div className="hidden sm:block">
            <dt className="typed-caption">Order</dt>
            <dd className="font-typed text-sm">{order.reference}</dd>
          </div>
        </dl>
        <Link href={`/orders/${order.id}`} className={cn(LINK, "text-[15px]")}>
          View order
        </Link>
      </div>

      {!paid && !cancelled ? (
        <div className="notice flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 px-4 py-3">
          <p className="leading-snug">
            <strong>Not paid yet.</strong> The{" "}
            {parcels.length === 1 ? "store gets" : "stores get"} your order once
            it&apos;s paid.
          </p>
          <Button asChild className="worn-btn font-bold">
            <Link href={`/orders/${order.id}`}>Finish paying</Link>
          </Button>
        </div>
      ) : null}

      <ul>
        {rows.map((row, index) => (
          <li
            key={row.key}
            className={cn(
              "grid items-center gap-x-4 py-2.5",
              index < rows.length - 1 &&
                "border-b border-dashed border-[var(--rule-soft)]",
            )}
            style={{ gridTemplateColumns: `${coversWidth}px minmax(0, 1fr)` }}
          >
            <Covers items={row.items} />
            <div className="min-w-0">
              <p className="text-[15px] leading-snug">
                {row.items.length > 0 ? (
                  <>
                    <strong className="font-bold">
                      {row.items.map((item) => item.bookTitle).join(", ")}
                    </strong>
                    {row.status ? (
                      <span className="text-muted-foreground"> · </span>
                    ) : null}
                  </>
                ) : null}
                {row.status ? (
                  <span
                    className={cn(row.cancelled && "text-muted-foreground")}
                  >
                    {row.status}
                  </span>
                ) : null}
              </p>
              {row.storeName ? (
                <p className="text-sm text-muted-foreground">
                  from {row.storeName}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {more > 0 ? (
        <p className="-mt-1.5 text-sm text-muted-foreground">
          And {more} more {more === 1 ? "book" : "books"} in this order.
        </p>
      ) : null}
    </article>
  );
}

function OrderHistorySkeleton() {
  return (
    <div className="space-y-[18px]" aria-busy>
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="sheet animate-pulse space-y-4 px-6 py-5">
          <div className="h-10 w-2/3 rounded bg-muted" />
          <div className="flex gap-2">
            <div className="h-16 w-11 rounded bg-muted" />
            <div className="h-16 w-11 rounded bg-muted" />
            <div className="ml-4 h-4 w-1/2 self-center rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderHistoryList() {
  const [page, setPage] = useState(1);

  const query = useQuery<PaginatedResponse<OrderSummary>>({
    queryKey: ["customer-orders", page],
    queryFn: () => apiFetch(readCustomerOrders({ page, size: 10 })),
  });

  const orders = query.data?.data ?? [];
  const totalPages = query.data?.pagination?.totalPages ?? 1;

  if (query.isLoading) {
    return <OrderHistorySkeleton />;
  }

  if (query.isError) {
    return (
      <p className="sheet px-6 py-5 text-destructive">
        Couldn&apos;t load your orders. Refresh the page to try again.
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="sheet flex max-w-xl flex-col items-start gap-3 px-6 py-6">
        <p className="text-lg font-bold">No orders yet.</p>
        <p className="text-muted-foreground">
          When you buy a book, it shows here.
        </p>
        <Button asChild className="worn-btn mt-1.5 font-bold">
          <Link href="/books">Browse books</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-[18px]">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}

      {totalPages > 1 ? (
        <nav
          aria-label="Pages"
          className="flex items-center justify-between border-t border-[var(--rule)] pt-5"
        >
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className={OUTLINE_BUTTON}
              disabled={page <= 1 || query.isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft className="size-4" aria-hidden />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={OUTLINE_BUTTON}
              disabled={page >= totalPages || query.isFetching}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
            >
              Next
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </nav>
      ) : null}

      {query.isFetching && !query.isLoading ? (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Updating…
        </p>
      ) : null}
    </div>
  );
}

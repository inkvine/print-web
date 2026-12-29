"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { checkoutKeys } from "@/lib/api/query-keys";
import {
  deliverToPlace,
  writeDeliverToCookie,
  type DeliverTo,
} from "@/lib/deliver-to";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import {
  estimateOrder,
  type OrderEstimatePayload,
  type StoreQuote,
} from "@customer/api";
import {
  linesByStore,
  removeFromCart,
  removeStoreFromCart,
  useCart,
  type CartLine,
} from "@customer/cart";
import { BUY_BUTTON, STAMP_TILTS, sheetShape } from "../brand";
import { DeliverToPicker } from "../books/[id]/deliver-to-picker";
import {
  CartCover,
  CartGrade,
  CartLinePrice,
  CartQuantity,
  LINK,
  PhoneBuyBar,
  Promises,
  StoreDelivery,
  StoreHead,
  SummaryRow,
  SummarySheet,
  SummaryTotal,
  books,
  editionOf,
} from "./cart-parts";

/**
 * The cart: each store's books together with what that store charges to deliver them to the
 * customer's area (the place the book pages use), and a summary with Check out. Checkout
 * prices it again to the address chosen there.
 */
export function CartView({
  initialPlace,
  signedIn,
}: {
  initialPlace: DeliverTo | null;
  signedIn: boolean;
}) {
  const { lines, ready, total, count } = useCart();
  const [place, setPlace] = useState(initialPlace);
  const [pickerOpen, setPickerOpen] = useState(false);
  const groups = useMemo(() => linesByStore(lines), [lines]);

  const input = useMemo<OrderEstimatePayload | null>(() => {
    if (!place || lines.length === 0) return null;
    return {
      state: place.state,
      lga: place.lga,
      items: lines.map((line) => ({
        storeInventoryId: line.storeInventoryId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
    };
  }, [place, lines]);

  const estimate = useQuery({
    queryKey: checkoutKeys.estimate(input),
    queryFn: () => estimateOrder(input!),
    enabled: input !== null,
    // A refused estimate (a book sold since) won't pass on a retry.
    retry: false,
    // A changed quantity keeps the last fees on screen while they're worked out again.
    placeholderData: keepPreviousData,
  });
  const priced = input ? (estimate.data?.data ?? null) : null;
  const pending = input !== null && estimate.isPending;
  // The last fees, shown faded while a new area's or quantity's are worked out.
  const refreshing = estimate.isPlaceholderData;
  const unpriceable =
    input !== null && !estimate.isFetching && priced === null && !pending;
  const quotes = new Map(
    (priced?.stores ?? []).map((quote) => [quote.storeId, quote]),
  );
  const unreachable = (priced?.stores ?? []).filter(
    (quote) => quote.unavailableReason,
  );
  const delivery =
    priced && unreachable.length === 0
      ? Number(priced.deliveryFeeAmount)
      : null;

  const savePlace = useCallback((next: { state: string; lga: string }) => {
    const chosen = deliverToPlace(next.state, next.lga);
    if (!chosen) return;
    writeDeliverToCookie(chosen);
    setPlace(chosen);
    setPickerOpen(false);
  }, []);

  if (!ready) {
    return (
      <CartPage>
        <p className="py-16 text-center text-muted-foreground">
          Loading your cart…
        </p>
      </CartPage>
    );
  }

  if (lines.length === 0) {
    return (
      <CartPage>
        <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
          Your cart
        </h1>
        <div className="sheet mt-7 flex max-w-xl flex-col items-start gap-3 px-6 py-6">
          <p className="text-lg font-bold">Your cart is empty.</p>
          <p className="text-muted-foreground">
            Books you add stay in this browser until you check out.
          </p>
          <Button asChild className="worn-btn mt-1.5 font-bold">
            <Link href="/books">Browse books</Link>
          </Button>
        </div>
        {signedIn ? (
          <p className="mt-4 text-sm">
            <Link href="/orders" className={LINK}>
              Your orders
            </Link>
          </p>
        ) : null}
      </CartPage>
    );
  }

  const firstStore = groups[0]?.lines[0]?.storeName;
  const sendsTogether =
    groups.length > 1
      ? "Each store sends its own books, for one delivery fee."
      : count > 1
        ? "They come together, for one delivery fee."
        : null;
  const grandTotal = formatPrice(delivery != null ? total + delivery : total);
  const next = signedIn
    ? "Next you choose an address and pay on Flutterwave."
    : "Next you sign in, choose an address and pay on Flutterwave.";

  return (
    <CartPage>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="space-y-2">
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
            Your cart
          </h1>
          <p className="text-muted-foreground md:text-[17px]">
            {books(count)} from{" "}
            {groups.length === 1 && firstStore
              ? firstStore
              : `${groups.length} stores`}
            .{sendsTogether ? ` ${sendsTogether}` : ""}
          </p>
        </div>
        <div className="w-full max-w-sm sm:w-auto">
          <DeliverToPicker
            place={place}
            open={pickerOpen}
            onOpenChange={setPickerOpen}
            onSave={savePlace}
            saving={false}
          />
        </div>
      </div>

      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <StoreGroup
              key={group.storeId}
              storeId={group.storeId}
              lines={group.lines}
              quote={quotes.get(group.storeId)}
              pending={pending}
              refreshing={refreshing}
              lga={place?.lga ?? null}
            />
          ))}
          <p className="text-[15px]">
            <Link href="/books" className={LINK}>
              Browse more books
            </Link>
          </p>
        </div>

        <SummarySheet>
          <dl className="flex flex-col gap-2.5">
            <SummaryRow label={`Books (${count})`} value={formatPrice(total)} />
            <SummaryRow
              label={
                delivery != null && groups.length > 1
                  ? `Delivery · ${groups.length} stores`
                  : "Delivery"
              }
              value={
                !place ? (
                  <button
                    type="button"
                    className={LINK}
                    onClick={() => setPickerOpen(true)}
                  >
                    Choose your area
                  </button>
                ) : pending ? (
                  <span className="font-normal text-muted-foreground">
                    Working out…
                  </span>
                ) : delivery != null ? (
                  <span
                    className={cn(
                      "transition-opacity",
                      refreshing && "opacity-50",
                    )}
                  >
                    {delivery === 0 ? "Free" : formatPrice(delivery)}
                  </span>
                ) : (
                  <span className="font-normal text-muted-foreground">
                    At checkout
                  </span>
                )
              }
            />
            <SummaryTotal
              label={delivery != null ? "Total" : "Total before delivery"}
              value={grandTotal}
            />
          </dl>
          <Button
            asChild
            className={cn(
              BUY_BUTTON,
              "worn-btn hidden min-h-[52px] w-full text-base font-bold md:inline-flex",
            )}
          >
            <Link href="/checkout">Check out</Link>
          </Button>
          <p className="text-sm leading-snug text-muted-foreground">{next}</p>
          {unpriceable ? (
            <p className="text-sm leading-snug">
              Delivery couldn&apos;t be worked out: a book may have sold since
              you added it. Checkout shows what&apos;s still there.
            </p>
          ) : null}
          <Promises points={["onArrival", "sevenDays"]} />
        </SummarySheet>
      </div>

      <PhoneBuyBar label="Check out">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">
              {books(count)} · {groups.length}{" "}
              {groups.length === 1 ? "store" : "stores"}
            </p>
            <p className="text-lg font-bold tabular-nums">{grandTotal}</p>
          </div>
          <Button
            asChild
            className={cn(BUY_BUTTON, "worn-btn min-h-[46px] flex-1 font-bold")}
          >
            <Link href="/checkout">Check out</Link>
          </Button>
        </div>
      </PhoneBuyBar>
    </CartPage>
  );
}

function CartPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="storefront-paper min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-6 md:pt-10">
        {children}
      </div>
    </div>
  );
}

/** One store's books, and what it charges to deliver them to the customer's area. */
function StoreGroup({
  storeId,
  lines,
  quote,
  pending,
  refreshing,
  lga,
}: {
  storeId: string;
  lines: CartLine[];
  quote: StoreQuote | undefined;
  pending: boolean;
  refreshing: boolean;
  lga: string | null;
}) {
  const name = lines[0]?.storeName ?? quote?.storeName ?? "A store";
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <section
      className={cn("sheet px-4 pb-4 pt-4 sm:px-6", sheetShape(storeId))}
      aria-label={`Books from ${name}`}
    >
      <StoreHead storeId={storeId} name={name} logo={lines[0]?.storeLogo} />
      <ul className="mt-3 border-t border-[var(--edge)]">
        {lines.map((line, index) => (
          <LineRow
            key={line.storeInventoryId}
            line={line}
            tilt={STAMP_TILTS[index % STAMP_TILTS.length]}
            last={index === lines.length - 1}
          />
        ))}
      </ul>
      {lga && (quote || pending) ? (
        <div
          className={cn(
            "border-t border-dashed border-[var(--rule-soft)] pt-3.5 transition-opacity",
            refreshing && "opacity-50",
          )}
        >
          {quote?.unavailableReason ? (
            <div className="notice flex flex-col gap-2.5 px-4 py-3">
              <p className="text-sm leading-snug">
                <strong>{quote.unavailableReason}.</strong> Choose another area,
                or remove {lines.length === 1 ? "its book" : "its books"}.
              </p>
              <button
                type="button"
                className={cn(LINK, "self-start text-sm")}
                onClick={() => removeStoreFromCart(storeId)}
              >
                Remove {lines.length === 1 ? "its book" : "its books"}
              </button>
            </div>
          ) : quote ? (
            <StoreDelivery quote={quote} lga={lga} count={count} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Working out delivery…
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}

/** A book in the cart: its cover, what it is, how many, and what it comes to. */
function LineRow({
  line,
  tilt,
  last,
}: {
  line: CartLine;
  tilt?: number;
  last: boolean;
}) {
  const edition = editionOf(line);
  return (
    <li
      className={cn(
        "grid grid-cols-[64px_minmax(0,1fr)_auto] gap-x-4 gap-y-3 py-4 sm:grid-cols-[72px_minmax(0,1fr)_8rem_9rem] sm:gap-x-5",
        !last && "border-b border-dashed border-[var(--rule-soft)]",
      )}
    >
      <CartCover line={line} className="row-span-2 w-full sm:row-span-1" />
      <div className="col-start-2 row-start-1 flex min-w-0 flex-col gap-1.5">
        {line.workId ? (
          <Link
            href={`/books/${line.workId}`}
            className="text-[17px] font-bold leading-snug underline-offset-4 hover:underline"
          >
            {line.title}
          </Link>
        ) : (
          <p className="text-[17px] font-bold leading-snug">{line.title}</p>
        )}
        {line.author ? (
          <p className="text-sm text-muted-foreground">{line.author}</p>
        ) : null}
        {edition ? <p className="font-typed text-[13px]">{edition}</p> : null}
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
          <CartGrade line={line} tilt={tilt} />
          <button
            type="button"
            className={cn(LINK, "text-sm")}
            onClick={() => removeFromCart(line.storeInventoryId)}
          >
            Remove
          </button>
        </div>
      </div>
      <div className="col-span-2 col-start-2 row-start-2 justify-self-end sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:justify-self-start">
        <CartQuantity line={line} />
      </div>
      <div className="col-start-3 row-start-1 justify-self-end sm:col-start-4">
        <CartLinePrice line={line} />
      </div>
    </li>
  );
}

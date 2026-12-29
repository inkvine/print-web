"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BUYER_PROTECTION } from "@/content/buyer-protection";
import { POLICY_PATHS } from "@/content/policies";
import { ApiError } from "@/lib/api";
import { checkoutKeys } from "@/lib/api/query-keys";
import { BRAND } from "@/lib/business";
import { formatPrice } from "@/lib/format-price";
import { paymentErrorMessage } from "@/lib/payment-errors";
import {
  applyPaymentCheckoutStart,
  buildPaymentReturnUrl,
  buildStandardCheckoutPayload,
  startPaymentCheckout,
} from "@/lib/payment-checkout";
import { cn } from "@/lib/utils";
import {
  createOrder,
  initiateOrderPayment,
  quoteOrder,
  type OrderQuotePayload,
  type StoreQuote,
} from "@customer/api";
import {
  clearCart,
  linesByStore,
  removeStoreFromCart,
  useCart,
  type CartLine,
} from "@customer/cart";
import { BUY_BUTTON, STAMP_TILTS } from "../brand";
import {
  CartCover,
  CartGrade,
  CartLinePrice,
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
} from "../cart/cart-parts";
import {
  CheckoutAddressPicker,
  type AddressPickerMode,
} from "./address-picker";

function makeReference() {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PRT-${Date.now()}-${rand}`;
}

/** After paying, in order: what the buying promises mean for this order. */
const NEXT = [
  ["You pay on Flutterwave.", "Then you come back here to see your order."],
  ["Each store sends its books.", BUYER_PROTECTION.sentInSevenDays],
  ["Your books arrive.", BUYER_PROTECTION.reportProblems],
  ["We pay the store.", "Until then, we hold your payment."],
] as const;

/**
 * Checkout as three steps: where the books go, the books from each store with what it
 * charges to deliver them there, and paying on Flutterwave. The summary beside them holds
 * the page's one buy button; on a phone it's in a bar at the bottom.
 */
export function CheckoutView() {
  const router = useRouter();
  const { lines, ready, total, count } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [shippingAddressId, setShippingAddressId] = useState<string | null>(
    null,
  );
  const [addressMode, setAddressMode] = useState<AddressPickerMode>("summary");
  const groups = useMemo(() => linesByStore(lines), [lines]);

  // Every order is delivered for now; pickup comes back later.
  const quoteInput = useMemo<OrderQuotePayload | null>(() => {
    if (!ready || lines.length === 0 || !shippingAddressId) return null;
    return {
      fulfillmentType: "DELIVERY",
      shippingAddressId,
      items: lines.map((line) => ({
        storeInventoryId: line.storeInventoryId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
    };
  }, [lines, ready, shippingAddressId]);

  const quoteQuery = useQuery({
    queryKey: checkoutKeys.quote(quoteInput),
    queryFn: () => quoteOrder(quoteInput!),
    enabled: quoteInput !== null,
    // A refused quote (no LGA, out of stock) won't pass on a retry.
    retry: false,
  });
  const quote = quoteInput ? quoteQuery.data?.data : undefined;
  const pending = quoteInput !== null && quoteQuery.isFetching;
  const quoteError =
    quoteInput && quoteQuery.error
      ? quoteQuery.error instanceof ApiError
        ? quoteQuery.error.message
        : "Could not work out delivery. Try again."
      : null;
  const quotes = new Map(
    (quote?.stores ?? []).map((store) => [store.storeId, store]),
  );
  const unreachable = (quote?.stores ?? []).filter(
    (store) => store.unavailableReason,
  );
  const canPlaceOrder = quote !== undefined && unreachable.length === 0;
  const firstUnreachable = unreachable[0];
  const unreachableCount = firstUnreachable
    ? (groups.find((group) => group.storeId === firstUnreachable.storeId)?.lines
        .length ?? 0)
    : 0;
  const blocked =
    unreachable.length === 1 && firstUnreachable
      ? `Remove the ${unreachableCount === 1 ? "book" : "books"} from ${firstUnreachable.storeName} or change the address to pay.`
      : unreachable.length > 1
        ? "Remove the books from stores that can't deliver, or change the address, to pay."
        : !shippingAddressId && ready && lines.length > 0
          ? "Add the address to deliver to, to pay."
          : null;
  const totalLabel = canPlaceOrder
    ? formatPrice(Number(quote.totalAmount))
    : "—";

  const changeAddress = useCallback(() => {
    setAddressMode("picker");
    document
      .getElementById("deliver-to")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  async function placeOrder() {
    if (lines.length === 0 || !canPlaceOrder || !quote || !quoteInput) return;
    setSubmitting(true);
    let orderId: string | null = null;
    try {
      const created = await createOrder({
        ...quoteInput,
        reference: makeReference(),
        totalAmount: Number(quote.totalAmount),
      });
      orderId = created.data.id;
      clearCart();

      const payment = await initiateOrderPayment(
        orderId,
        buildStandardCheckoutPayload(buildPaymentReturnUrl(orderId)),
      );
      if (!payment) {
        // Already paid: nothing to check out.
        router.push(`/orders/${orderId}`);
        return;
      }
      const start = startPaymentCheckout(payment.data);

      if (start.type === "redirect") {
        applyPaymentCheckoutStart(start);
        return;
      }

      toast.error("Could not start checkout. Try again.");
      router.push(`/orders/${orderId}`);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? paymentErrorMessage(err.message)
          : "Could not place order.";
      toast.error(message);
      if (orderId) router.push(`/orders/${orderId}`);
    } finally {
      setSubmitting(false);
    }
  }

  const payLabel = submitting ? "Processing…" : "Continue to payment";

  return (
    <div className="storefront-paper min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6">
        <nav aria-label="Steps" className="typed-label typed-small">
          <ol className="flex flex-wrap items-baseline gap-1.5">
            <li>
              <Link
                href="/cart"
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                Cart
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-foreground" aria-current="step">
              Checkout
            </li>
            <li aria-hidden>/</li>
            <li>Pay on Flutterwave</li>
          </ol>
        </nav>
        <h1 className="mt-3 text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
          Checkout
        </h1>

        {!ready ? (
          <p className="py-16 text-center text-muted-foreground">Loading…</p>
        ) : lines.length === 0 ? (
          <div className="sheet mt-7 flex max-w-xl flex-col items-start gap-3 px-6 py-6">
            <p className="text-lg font-bold">Your cart is empty.</p>
            <Button asChild className="worn-btn mt-1.5 font-bold">
              <Link href="/books">Browse books</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
            <div className="flex flex-col gap-5">
              <CheckoutAddressPicker
                heading="1 · Deliver to"
                selectedId={shippingAddressId}
                onSelectedIdChange={setShippingAddressId}
                mode={addressMode}
                onModeChange={setAddressMode}
              />

              <section
                className="sheet sheet-4 px-4 pb-1 pt-[18px] sm:px-6"
                aria-labelledby="books-heading"
              >
                <div className="typed-label rule-double flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
                  <h2 id="books-heading" className="text-foreground">
                    2 · Your books
                  </h2>
                  <Link
                    href="/cart"
                    className={cn(
                      LINK,
                      "font-[family-name:var(--font-storefront-sans)] text-sm normal-case tracking-normal",
                    )}
                  >
                    Edit cart
                  </Link>
                </div>
                {groups.map((group, index) => (
                  <StoreBooks
                    key={group.storeId}
                    storeId={group.storeId}
                    lines={group.lines}
                    quote={quotes.get(group.storeId)}
                    pending={pending}
                    others={groups.length > 1}
                    last={index === groups.length - 1}
                    onChangeAddress={changeAddress}
                  />
                ))}
              </section>

              <section
                className="sheet sheet-3 px-4 pb-5 pt-[18px] sm:px-6"
                aria-labelledby="payment-heading"
              >
                <div className="typed-label rule-double pb-2">
                  <h2 id="payment-heading" className="text-foreground">
                    3 · Payment
                  </h2>
                </div>
                <p className="mt-3.5 flex gap-2 text-[15px] leading-snug">
                  <Lock
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <span>
                    You pay on Flutterwave&apos;s secure page. {BRAND} never
                    sees your card.
                  </span>
                </p>
                <p className="typed-caption mt-5">What happens next</p>
                <ol className="mt-2.5 space-y-2.5">
                  {NEXT.map(([step, detail], index) => (
                    <li
                      key={step}
                      className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-baseline gap-2"
                    >
                      <span className="font-typed text-[13px] font-bold text-muted-foreground">
                        {index + 1}
                      </span>
                      <p className="text-[15px] leading-snug">
                        <strong>{step}</strong>{" "}
                        <span className="text-muted-foreground">{detail}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <SummarySheet>
              <dl className="flex flex-col gap-2.5">
                <SummaryRow
                  label={`Books (${count})`}
                  value={formatPrice(quote ? Number(quote.itemsAmount) : total)}
                />
                {quote ? (
                  quote.stores
                    .filter((store) => !store.unavailableReason)
                    .map((store) => (
                      <SummaryRow
                        key={store.storeId}
                        label={
                          quote.stores.length > 1
                            ? `Delivery from ${store.storeName}`
                            : "Delivery"
                        }
                        value={
                          Number(store.deliveryFeeAmount) === 0
                            ? "Free"
                            : formatPrice(Number(store.deliveryFeeAmount))
                        }
                      />
                    ))
                ) : (
                  <SummaryRow
                    label="Delivery"
                    value={
                      <span className="font-normal text-muted-foreground">
                        {pending ? "Working out…" : "—"}
                      </span>
                    }
                  />
                )}
                <SummaryTotal value={totalLabel} />
              </dl>
              <Button
                type="button"
                className={cn(
                  BUY_BUTTON,
                  "worn-btn hidden min-h-[52px] w-full text-base font-bold md:inline-flex",
                )}
                disabled={submitting || !canPlaceOrder}
                onClick={placeOrder}
              >
                {payLabel}
              </Button>
              {blocked ? (
                <p className="hidden text-sm leading-snug md:block">
                  {blocked}
                </p>
              ) : null}
              {quoteError ? (
                <p className="text-sm text-destructive">{quoteError}</p>
              ) : null}
              <p className="text-[13px] leading-normal text-muted-foreground">
                By placing this order you agree to the{" "}
                <Link
                  href={POLICY_PATHS.terms}
                  className="text-foreground underline underline-offset-4"
                >
                  Terms of Use
                </Link>{" "}
                and the{" "}
                <Link
                  href={POLICY_PATHS.refunds}
                  className="text-foreground underline underline-offset-4"
                >
                  Refund &amp; Returns Policy
                </Link>
                .
              </p>
              <Promises points={["untilShipped"]} />
            </SummarySheet>
          </div>
        )}
      </div>

      {ready && lines.length > 0 ? (
        <PhoneBuyBar label="Pay for your order">
          {blocked ? (
            <p className="mb-2 text-[13px] leading-snug">{blocked}</p>
          ) : null}
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                Total · {books(count)}
              </p>
              <p className="text-lg font-bold tabular-nums">{totalLabel}</p>
            </div>
            <Button
              type="button"
              className={cn(
                BUY_BUTTON,
                "worn-btn min-h-[46px] flex-1 font-bold",
              )}
              disabled={submitting || !canPlaceOrder}
              onClick={placeOrder}
            >
              {payLabel}
            </Button>
          </div>
        </PhoneBuyBar>
      ) : null}
    </div>
  );
}

/** One store's books under "Your books", with its delivery fee to the address, or, if it
 *  can't deliver there, the two ways on. */
function StoreBooks({
  storeId,
  lines,
  quote,
  pending,
  others,
  last,
  onChangeAddress,
}: {
  storeId: string;
  lines: CartLine[];
  quote: StoreQuote | undefined;
  pending: boolean;
  /** Other stores' books are in the order too. */
  others: boolean;
  last: boolean;
  onChangeAddress: () => void;
}) {
  const name = lines[0]?.storeName ?? quote?.storeName ?? "A store";
  const its = lines.length === 1 ? "its book" : "its books";
  return (
    <div
      className={cn(
        "py-4",
        !last && "border-b border-dashed border-[var(--rule-soft)]",
      )}
    >
      <StoreHead
        storeId={storeId}
        name={name}
        logo={lines[0]?.storeLogo}
        from
      />
      <ul className="mt-1.5">
        {lines.map((line, index) => {
          const edition = editionOf(line);
          return (
            <li
              key={line.storeInventoryId}
              className={cn(
                "grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-4 py-2.5",
                index < lines.length - 1 &&
                  "border-b border-dashed border-[var(--rule-soft)]",
              )}
            >
              <CartCover line={line} className="w-full" />
              <div className="flex min-w-0 flex-col gap-1.5">
                <p className="text-[15px] font-bold leading-snug">
                  {line.title}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {edition ? (
                    <span className="font-typed text-[13px]">{edition}</span>
                  ) : null}
                  <CartGrade
                    line={line}
                    tilt={STAMP_TILTS[index % STAMP_TILTS.length]}
                  />
                  <span className="text-sm text-muted-foreground">
                    × {line.quantity}
                  </span>
                </div>
              </div>
              <CartLinePrice line={line} size="sm" />
            </li>
          );
        })}
      </ul>
      <div className="mt-2">
        {quote?.unavailableReason ? (
          <div className="notice flex flex-col gap-2.5 px-4 py-3.5">
            <p className="text-[15px] leading-snug">
              <strong>{quote.unavailableReason}.</strong>{" "}
              {others
                ? `Remove ${its} to order the rest, or deliver somewhere else.`
                : `Deliver somewhere else, or remove ${its}.`}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button
                type="button"
                variant="outline"
                className="worn-btn border-[1.5px] border-foreground bg-transparent font-bold hover:bg-[var(--surface-hover)] hover:text-foreground"
                onClick={() => removeStoreFromCart(storeId)}
              >
                Remove {its}
              </Button>
              <button
                type="button"
                className={cn(LINK, "text-sm")}
                onClick={onChangeAddress}
              >
                Change address
              </button>
            </div>
          </div>
        ) : quote ? (
          <StoreDelivery quote={quote} />
        ) : pending ? (
          <p className="text-sm text-muted-foreground">Working out delivery…</p>
        ) : null}
      </div>
    </div>
  );
}

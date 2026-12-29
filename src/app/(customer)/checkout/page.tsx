"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckoutAddressPicker } from "@/components/address/checkout-address-picker";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { describeDeliveryWindow } from "@/lib/api/delivery-zone";
import { checkoutKeys } from "@/lib/api/query-keys";
import { paymentErrorMessage } from "@/lib/payment-errors";
import { POLICY_PATHS } from "@/content/policies";
import {
  createOrder,
  formatPrice,
  initiateOrderPayment,
  quoteOrder,
  type OrderQuote,
  type OrderQuotePayload,
} from "@customer/api";
import { clearCart, useCart } from "@customer/cart";
import {
  applyPaymentCheckoutStart,
  buildStandardCheckoutPayload,
  buildPaymentReturnUrl,
  startPaymentCheckout,
} from "@/lib/payment-checkout";
import { BUY_BUTTON } from "../brand";

function makeReference() {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PRT-${Date.now()}-${rand}`;
}

function SummaryRow({
  label,
  hint,
  value,
  emphasis = false,
}: {
  label: string;
  hint?: string | null;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={
        emphasis
          ? "flex justify-between gap-4 border-t border-border/70 pt-3 text-lg font-semibold"
          : "flex justify-between gap-4 text-sm"
      }
    >
      <dt>
        {label}
        {hint ? <span className="ml-2 text-muted-foreground">{hint}</span> : null}
      </dt>
      <dd className={emphasis ? "font-display" : "font-medium"}>{value}</dd>
    </div>
  );
}

/** Items, each store's delivery fee and the total the order will be placed at. */
function CheckoutSummary({
  quote,
  isLoading,
  errorMessage,
  cartTotal,
}: {
  quote: OrderQuote | undefined;
  isLoading: boolean;
  errorMessage: string | null;
  cartTotal: number;
}) {
  const unavailable = (quote?.stores ?? []).filter((store) => store.unavailableReason);
  const delivering = (quote?.stores ?? []).filter((store) => !store.unavailableReason);
  const pending = isLoading ? "Calculating…" : "—";

  return (
    <div className="space-y-4">
      <dl className="space-y-2">
        <SummaryRow
          label="Items"
          value={formatPrice(quote ? Number(quote.itemsAmount) : cartTotal)}
        />
        {quote ? (
          delivering.map((store) => (
            <SummaryRow
              key={store.storeId}
              label={
                quote.stores.length > 1 ? `Delivery from ${store.storeName}` : "Delivery"
              }
              hint={describeDeliveryWindow(store.estimatedDaysMin, store.estimatedDaysMax)}
              value={formatPrice(Number(store.deliveryFeeAmount))}
            />
          ))
        ) : (
          <SummaryRow label="Delivery" value={pending} />
        )}
        <SummaryRow
          label="Total"
          value={quote && unavailable.length === 0 ? formatPrice(Number(quote.totalAmount)) : pending}
          emphasis
        />
      </dl>

      {unavailable.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          {unavailable.map((store) => (
            <p key={store.storeId}>{store.unavailableReason}.</p>
          ))}
          <p className="mt-1">Remove their items from your cart or choose another address.</p>
        </div>
      ) : null}
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, ready, total } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [shippingAddressId, setShippingAddressId] = useState<string | null>(null);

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
  const quoteError =
    quoteInput && quoteQuery.error
      ? quoteQuery.error instanceof ApiError
        ? quoteQuery.error.message
        : "Could not work out delivery. Try again."
      : null;
  const canPlaceOrder =
    quote !== undefined && quote.stores.every((store) => !store.unavailableReason);

  return (
    <div className="storefront-grain min-h-[70vh]">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-14">
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
          Checkout
        </h1>
        <p className="mt-2 text-muted-foreground">
          Confirm your order details
        </p>

        <div className="mt-10">
          {!ready ? (
            <p className="py-16 text-center text-muted-foreground">Loading…</p>
          ) : lines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-muted-foreground">Your cart is empty.</p>
              <Link
                href="/books"
                className="mt-4 inline-flex text-sm font-semibold underline-offset-4 hover:underline"
              >
                Browse books
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <CheckoutAddressPicker
                selectedId={shippingAddressId}
                onSelectedIdChange={setShippingAddressId}
              />

              <ul className="divide-y divide-border/70 border-y border-border/70">
                {lines.map((line) => (
                  <li
                    key={line.storeInventoryId}
                    className="flex justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="font-medium">{line.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Qty {line.quantity}
                        {line.configLabel && line.configLabel !== "—"
                          ? ` · ${line.configLabel}`
                          : ""}
                      </p>
                      {line.storeName ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Sold by {line.storeName}
                        </p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-sm font-medium">
                      {formatPrice(line.unitPrice * line.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <CheckoutSummary
                quote={quote}
                isLoading={quoteInput !== null && quoteQuery.isFetching}
                errorMessage={quoteError}
                cartTotal={total}
              />

              <div className="space-y-1 text-sm text-muted-foreground sm:text-right">
                <p>
                  We pay the store only after your books arrive.{" "}
                  <Link
                    href={POLICY_PATHS.howItWorks}
                    className="text-foreground underline underline-offset-4"
                  >
                    How buying works
                  </Link>
                </p>
                <p>
                  By placing this order you agree to the{" "}
                  <Link href={POLICY_PATHS.terms} className="text-foreground underline underline-offset-4">
                    Terms of Use
                  </Link>{" "}
                  and the{" "}
                  <Link href={POLICY_PATHS.refunds} className="text-foreground underline underline-offset-4">
                    Refund &amp; Returns Policy
                  </Link>
                  .
                </p>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  className={BUY_BUTTON}
                  disabled={submitting || !canPlaceOrder}
                  onClick={async () => {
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
                        buildStandardCheckoutPayload(
                          buildPaymentReturnUrl(orderId),
                        ),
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
                      if (orderId) {
                        toast.error(message);
                        router.push(`/orders/${orderId}`);
                      } else {
                        toast.error(message);
                      }
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                >
                  {submitting ? "Processing…" : "Proceed to payment"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

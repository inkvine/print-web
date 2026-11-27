"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckoutAddressPicker } from "@/components/address/checkout-address-picker";
import {
  CheckoutPickupLocationDisplay,
  usePickupAvailable,
} from "@/components/address/checkout-pickup-location-display";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { describeDeliveryWindow } from "@/lib/api/delivery-zone";
import { checkoutKeys } from "@/lib/api/query-keys";
import { paymentErrorMessage } from "@/lib/payment-errors";
import {
  createOrder,
  formatPrice,
  initiateOrderPayment,
  quoteOrder,
  type OrderQuote,
  type OrderQuotePayload,
} from "@customer/api";
import { clearCart, uniqueSellerIds, useCart } from "@customer/cart";
import {
  applyPaymentCheckoutStart,
  buildStandardCheckoutPayload,
  buildPaymentReturnUrl,
  startPaymentCheckout,
} from "@/lib/payment-checkout";

function makeReference() {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PRT-${Date.now()}-${rand}`;
}

type FulfillmentType = "DELIVERY" | "PICKUP";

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

/** Items, each seller's delivery fee and the total the order will be placed at. */
function CheckoutSummary({
  quote,
  fulfillmentType,
  isLoading,
  errorMessage,
  cartTotal,
}: {
  quote: OrderQuote | undefined;
  fulfillmentType: FulfillmentType;
  isLoading: boolean;
  errorMessage: string | null;
  cartTotal: number;
}) {
  const unavailable = (quote?.sellers ?? []).filter((seller) => seller.unavailable_reason);
  const delivering = (quote?.sellers ?? []).filter((seller) => !seller.unavailable_reason);
  const pending = isLoading ? "Calculating…" : "—";

  return (
    <div className="space-y-4">
      <dl className="space-y-2">
        <SummaryRow
          label="Items"
          value={formatPrice(quote ? Number(quote.items_amount) : cartTotal)}
        />
        {fulfillmentType === "PICKUP" ? (
          <SummaryRow label="Pickup" value="Free" />
        ) : quote ? (
          delivering.map((seller) => (
            <SummaryRow
              key={seller.seller_id}
              label={
                quote.sellers.length > 1 ? `Delivery from ${seller.seller_name}` : "Delivery"
              }
              hint={describeDeliveryWindow(seller.estimated_days_min, seller.estimated_days_max)}
              value={formatPrice(Number(seller.delivery_fee_amount))}
            />
          ))
        ) : (
          <SummaryRow label="Delivery" value={pending} />
        )}
        <SummaryRow
          label="Total"
          value={quote && unavailable.length === 0 ? formatPrice(Number(quote.total_amount)) : pending}
          emphasis
        />
      </dl>

      {unavailable.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          {unavailable.map((seller) => (
            <p key={seller.seller_id}>{seller.unavailable_reason}.</p>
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
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("DELIVERY");
  const [shippingAddressId, setShippingAddressId] = useState<string | null>(null);
  const [pickupLocationId, setPickupLocationId] = useState<string | null>(null);

  const sellerIds = uniqueSellerIds(lines);
  const singleSellerId = sellerIds.length === 1 ? sellerIds[0] : null;
  const { available: pickupAvailable, isLoading: pickupLoading } =
    usePickupAvailable(singleSellerId);

  useEffect(() => {
    if (!singleSellerId && fulfillmentType === "PICKUP") {
      setFulfillmentType("DELIVERY");
      setPickupLocationId(null);
    }
  }, [fulfillmentType, singleSellerId]);

  const handlePickupLocationLoaded = useCallback((id: string | null) => {
    setPickupLocationId(id);
  }, []);

  const hasDestination = useMemo(() => {
    if (fulfillmentType === "DELIVERY") {
      return Boolean(shippingAddressId);
    }
    return Boolean(singleSellerId && pickupLocationId);
  }, [fulfillmentType, pickupLocationId, shippingAddressId, singleSellerId]);

  const quoteInput = useMemo<OrderQuotePayload | null>(() => {
    if (!ready || lines.length === 0 || !hasDestination) return null;
    return {
      fulfillment_type: fulfillmentType,
      ...(fulfillmentType === "DELIVERY"
        ? { shipping_address_id: shippingAddressId! }
        : { pickup_location_id: pickupLocationId! }),
      items: lines.map((line) => ({
        seller_inventory_id: line.sellerInventoryId,
        quantity: line.quantity,
        unit_price: line.unitPrice,
      })),
    };
  }, [fulfillmentType, hasDestination, lines, pickupLocationId, ready, shippingAddressId]);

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
    quote !== undefined && quote.sellers.every((seller) => !seller.unavailable_reason);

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
              <fieldset className="space-y-3">
                <legend className="text-sm font-medium">Fulfillment</legend>
                <div className="flex flex-wrap gap-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2.5 has-[:checked]:border-primary has-[:checked]:bg-muted/40">
                    <input
                      type="radio"
                      name="fulfillment-type"
                      value="DELIVERY"
                      checked={fulfillmentType === "DELIVERY"}
                      onChange={() => setFulfillmentType("DELIVERY")}
                    />
                    <span className="text-sm font-medium">Delivery</span>
                  </label>
                  {singleSellerId && pickupAvailable ? (
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2.5 has-[:checked]:border-primary has-[:checked]:bg-muted/40">
                      <input
                        type="radio"
                        name="fulfillment-type"
                        value="PICKUP"
                        checked={fulfillmentType === "PICKUP"}
                        onChange={() => setFulfillmentType("PICKUP")}
                      />
                      <span className="text-sm font-medium">Pickup</span>
                    </label>
                  ) : singleSellerId && pickupLoading ? (
                    <p className="self-center text-sm text-muted-foreground">
                      Checking pickup options…
                    </p>
                  ) : sellerIds.length > 1 ? (
                    <p className="self-center text-sm text-muted-foreground">
                      Pickup is available only for carts from one store.
                    </p>
                  ) : null}
                </div>
              </fieldset>

              {fulfillmentType === "DELIVERY" ? (
                <CheckoutAddressPicker
                  selectedId={shippingAddressId}
                  onSelectedIdChange={setShippingAddressId}
                />
              ) : singleSellerId ? (
                <CheckoutPickupLocationDisplay
                  sellerId={singleSellerId}
                  onLocationLoaded={handlePickupLocationLoaded}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Pickup is unavailable for this cart.
                </p>
              )}

              <ul className="divide-y divide-border/70 border-y border-border/70">
                {lines.map((line) => (
                  <li
                    key={line.sellerInventoryId}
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
                      {line.sellerName ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Sold by {line.sellerName}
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
                fulfillmentType={fulfillmentType}
                isLoading={quoteInput !== null && quoteQuery.isFetching}
                errorMessage={quoteError}
                cartTotal={total}
              />

              <div className="flex justify-end">
                <Button
                  type="button"
                  disabled={submitting || !canPlaceOrder}
                  onClick={async () => {
                    if (lines.length === 0 || !canPlaceOrder || !quote || !quoteInput) return;
                    setSubmitting(true);
                    let orderId: string | null = null;
                    try {
                      const created = await createOrder({
                        ...quoteInput,
                        reference: makeReference(),
                        total_amount: Number(quote.total_amount),
                      });
                      orderId = created.data.id;
                      clearCart();

                      const payment = await initiateOrderPayment(
                        orderId,
                        buildStandardCheckoutPayload(
                          buildPaymentReturnUrl(orderId),
                        ),
                      );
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

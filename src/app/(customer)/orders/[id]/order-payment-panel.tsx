"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format-price";
import { paymentErrorMessage } from "@/lib/payment-errors";
import {
  applyPaymentCheckoutStart,
  buildStandardCheckoutPayload,
  buildPaymentReturnUrl,
  confirmOrderPayment,
  pollOrderPaymentStatus,
  startPaymentCheckout,
} from "@/lib/payment-checkout";
import { initiateOrderPayment, type OrderPaymentStatus } from "@customer/api";

type Props = {
  orderId: string;
  orderStatus: string;
  paymentStatus: OrderPaymentStatus;
  totalAmount: number;
  currency: string;
};

/**
 * CONFIRMING: back from Flutterwave and checking, so there's no "Pay now" to press twice.
 * UNCONFIRMED: still not confirmed after that; "Pay now" comes back with a note.
 */
type ReturnPhase = "NONE" | "CONFIRMING" | "UNCONFIRMED";

export function OrderPaymentPanel({
  orderId,
  orderStatus,
  paymentStatus,
  totalAmount,
  currency,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Read once: the URL is cleaned up below, and that mustn't restart the check.
  const fromReturn = useRef(searchParams.get("payment") === "return").current;
  const [paying, setPaying] = useState(false);
  const [phase, setPhase] = useState<ReturnPhase>(fromReturn ? "CONFIRMING" : "NONE");
  const returnUrlCleaned = useRef(false);
  const cancelled = orderStatus === "CANCELLED";

  useEffect(() => {
    if (paymentStatus !== "PENDING" || cancelled) {
      return;
    }

    const controller = new AbortController();
    if (fromReturn && !returnUrlCleaned.current) {
      returnUrlCleaned.current = true;
      router.replace(`/orders/${orderId}`);
    }

    const onPaid = () => {
      toast.success("Payment confirmed.");
      router.refresh();
    };
    const onRefunded = () => {
      toast.error("Payment could not be completed and was refunded.");
      router.refresh();
    };

    void (async () => {
      if (fromReturn) {
        // Settle it now rather than wait for Flutterwave's webhook.
        const status = await confirmOrderPayment(orderId);
        if (controller.signal.aborted) return;
        if (status === "PAID") return onPaid();
        if (status === "REFUNDED") return onRefunded();
      }
      await pollOrderPaymentStatus(
        orderId,
        {
          maxAttempts: fromReturn ? 5 : 10,
          intervalMs: fromReturn ? 4000 : 8000,
          onPaid,
          onRefunded,
          onTimeout: () => {
            if (fromReturn) {
              setPhase("UNCONFIRMED");
              router.refresh();
            }
          },
        },
        controller.signal,
      );
    })();

    return () => {
      controller.abort();
    };
  }, [orderId, paymentStatus, cancelled, fromReturn, router]);

  if (paymentStatus === "PAID" || paymentStatus === "NONE") {
    return null;
  }

  if (paymentStatus === "REFUNDED") {
    return (
      <div className="rounded-lg border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        Payment was refunded for this order.
      </div>
    );
  }

  // A cancelled order that was never paid takes no payment.
  if (cancelled) {
    return null;
  }

  if (phase === "CONFIRMING") {
    return (
      <div className="rounded-lg border border-border/70 bg-muted/30 px-4 py-4">
        <p className="font-medium">Confirming your payment…</p>
        <p className="mt-1 text-sm text-muted-foreground">
          This usually takes a few seconds. Please don&apos;t pay again.
        </p>
      </div>
    );
  }

  async function handlePay() {
    setPaying(true);
    try {
      const res = await initiateOrderPayment(
        orderId,
        buildStandardCheckoutPayload(buildPaymentReturnUrl(orderId)),
      );
      if (!res) {
        // An earlier payment went through; the backend has just confirmed it.
        toast.success("This order is already paid.");
        router.refresh();
        return;
      }
      const start = startPaymentCheckout(res.data);

      if (start.type === "redirect") {
        applyPaymentCheckoutStart(start);
        return;
      }

      toast.error("Could not start checkout. Try again.");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? paymentErrorMessage(err.message)
          : "Could not start payment.",
      );
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="space-y-4 rounded-lg border border-amber-500/40 bg-amber-500/5 px-4 py-4">
      <div>
        <p className="font-medium">Payment required</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete payment of{" "}
          <span className="font-medium text-foreground">
            {formatPrice(totalAmount, currency)}
          </span>{" "}
          to confirm this order. You will choose your payment method on the
          secure Flutterwave checkout page.
        </p>
        {phase === "UNCONFIRMED" ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Already paid? We haven&apos;t had confirmation yet; this page
            updates when we do. If you pay twice, the extra payment is refunded
            automatically.
          </p>
        ) : null}
      </div>
      <Button type="button" disabled={paying} onClick={handlePay}>
        {paying ? "Starting checkout…" : "Pay now"}
      </Button>
    </div>
  );
}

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
import { cn } from "@/lib/utils";
import { initiateOrderPayment, type OrderPaymentStatus } from "@customer/api";
import { BUY_BUTTON } from "../../brand";
import { PhoneBuyBar } from "../../cart/cart-parts";

type Props = {
  orderId: string;
  orderStatus: string;
  paymentStatus: OrderPaymentStatus;
  totalAmount: number;
  currency: string;
  /** Who gets the order once it's paid: "Inkwell Market", "the stores". */
  sendsTo: string;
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
  sendsTo,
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

  if (paymentStatus === "PAID") {
    return null;
  }

  // A refunded order says so in its summary; a cancelled one that was never paid takes none.
  if (paymentStatus === "REFUNDED" || cancelled) {
    return null;
  }

  if (phase === "CONFIRMING") {
    return (
      <div className="sheet px-5 py-4" role="status">
        <p className="font-bold">Confirming your payment…</p>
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

  const amount = formatPrice(totalAmount, currency);
  const payLabel = paying ? "Starting checkout…" : `Pay ${amount}`;
  return (
    <>
      <div className="notice flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="space-y-1.5">
          <p className="leading-snug">
            <strong>Not paid yet.</strong> {sendsTo} gets your order once it&apos;s paid. You
            choose how to pay on Flutterwave&apos;s secure page.
          </p>
          {phase === "UNCONFIRMED" ? (
            <p className="text-sm text-muted-foreground">
              Paid already? We haven&apos;t had confirmation yet; this page updates when we do.
              If you pay twice, the extra payment is refunded automatically.
            </p>
          ) : null}
        </div>
        <Button
          type="button"
          className={cn(BUY_BUTTON, "worn-btn hidden min-h-[48px] shrink-0 px-6 font-bold md:inline-flex")}
          disabled={paying}
          onClick={handlePay}
        >
          {payLabel}
        </Button>
      </div>
      <PhoneBuyBar label="Pay for your order">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-lg font-bold tabular-nums">{amount}</p>
          </div>
          <Button
            type="button"
            className={cn(BUY_BUTTON, "worn-btn min-h-[46px] flex-1 font-bold")}
            disabled={paying}
            onClick={handlePay}
          >
            {payLabel}
          </Button>
        </div>
      </PhoneBuyBar>
    </>
  );
}

"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FulfillmentAddressPanel } from "@/components/address/fulfillment-address-panel";
import { StatusBadge } from "@/components/status-badge";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format-price";
import { describeDeliveryWindow } from "@/lib/api/delivery-zone";
import { BUSINESS } from "@/lib/business";
import {
  StoreOrderDetail,
  StoreOrderDispute,
  OrderFulfillmentStatus,
  OrderShipment,
  ShippingDetails,
  readStoreOrderById,
} from "@/lib/api/order";
import { storeOrderKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import { useConfirm } from "@/components/confirm-dialog-provider";
import { canUpdateOrderStatus, getSellerPaymentBlockedMessage, getSellerPaymentStatusBadgeLabel, nextOrderStatuses } from "@/lib/order-status";
import { useUpdateStoreOrderStatus } from "@/lib/hooks/use-update-store-order-status";
import type { BaseResponse } from "@/lib/model";

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusLabel(status: string): string {
  const normalized = status.trim().toUpperCase();
  return normalized.charAt(0) + normalized.slice(1).toLowerCase();
}

const DELIVERY_CONFIRMED_BY = {
  CUSTOMER: "Confirmed by the customer",
  SELLER: "Marked by you",
  SYSTEM: "Counted as delivered by Inkvine",
} as const;

/** What happens if the seller doesn't act by the order's deadlines. */
function DeadlineNotice({
  status,
  fulfillBy,
  autoCancelAt,
  deliverBy,
  pickup,
}: {
  status: string;
  fulfillBy?: string | null;
  autoCancelAt?: string | null;
  deliverBy?: string | null;
  pickup: boolean;
}) {
  if (!fulfillBy) return null;
  const due = formatDate(fulfillBy);
  const late = new Date(fulfillBy) <= new Date();
  const lines: string[] = [];
  if (status === "PLACED" || status === "CONFIRMED") {
    if (!late) {
      lines.push(
        pickup
          ? `Have it ready for pickup by ${due}. If it's late, the customer can cancel for a refund.`
          : `Ship it by ${due}. If it's late, the customer can cancel for a refund.`,
      );
    } else {
      lines.push(
        `This order was due by ${due}. ${pickup ? "Mark it ready for pickup" : "Mark it shipped"} as soon as you can; until then the customer can cancel it for a refund.`,
      );
    }
    if (autoCancelAt) {
      lines.push(
        `If it's not ${pickup ? "ready" : "shipped"} by ${formatDate(autoCancelAt)}, it's cancelled and the customer refunded.`,
      );
    }
    if (late) {
      lines.push(
        "If the customer already has it, ask them to confirm on their order page so you're paid.",
      );
    }
  } else if (status === "READY_FOR_PICKUP" && autoCancelAt) {
    lines.push(
      `If the customer hasn't collected it by ${formatDate(autoCancelAt)}, it's cancelled and they're refunded.`,
    );
  } else if (status === "SHIPPED") {
    if (late) {
      lines.push(`Delivery was due by ${due}. The customer can now report it missing.`);
    }
    if (deliverBy) {
      lines.push(
        `Mark it delivered once it arrives. If nobody does by ${formatDate(deliverBy)}, it counts as delivered then.`,
      );
    }
  }
  if (lines.length === 0) return null;
  return (
    <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

function lineTotal(item: StoreOrderDetail["items"][number]): number {
  return Number(item.unitPrice) * item.quantity;
}

function OrderLineItem({
  item,
  currency,
}: {
  item: StoreOrderDetail["items"][number];
  currency: string;
}) {
  return (
    <li className="flex flex-col gap-4 border-b border-border/60 py-4 last:border-b-0 sm:flex-row sm:items-start">
      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted">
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
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">{item.bookTitle}</p>
        {item.authorNames.length > 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {item.authorNames.join(", ")}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-muted-foreground">
          {formatPrice(Number(item.unitPrice), currency)} ×{" "}
          {item.quantity}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold sm:text-right">
        {formatPrice(lineTotal(item), currency)}
      </p>
    </li>
  );
}

const REPORT_REASONS: Record<StoreOrderDispute["reason"], string> = {
  NOT_RECEIVED: "Didn't arrive",
  DAMAGED: "Arrived damaged",
  WRONG_ITEM: "Wrong book",
  NOT_AS_DESCRIBED: "Not as described",
  OTHER: "Something else",
};

/** The customer's report about this order, and what was decided. */
function DisputePanel({ dispute }: { dispute: StoreOrderDispute }) {
  const decision =
    dispute.disputeStatus === "OPEN"
      ? `We're looking into it and decide within 3 days of the report. Send anything that helps, such as the carrier, tracking reference or photos, to ${BUSINESS.supportEmail} with the order number.`
      : dispute.disputeStatus === "RESOLVED_REFUND"
        ? "Decided for the customer: they were refunded, and you aren't paid for this order."
        : "Decided for you: your payout for this order goes ahead.";
  return (
    <section className="overflow-hidden border border-border/70 bg-card shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-border/60 px-4 py-3 sm:px-5">
        <h2 className="font-display text-lg font-semibold">Customer&apos;s report</h2>
        <StatusBadge status={dispute.disputeStatus} />
      </div>
      <div className="space-y-2 px-4 py-4 text-sm sm:px-5">
        <p className="font-medium">
          {REPORT_REASONS[dispute.reason]}
          <span className="font-normal text-muted-foreground">
            {" "}
            · Reported {formatDate(dispute.createdAt)}
          </span>
        </p>
        {dispute.details ? <p className="whitespace-pre-wrap">{dispute.details}</p> : null}
        <p className="text-muted-foreground">{decision}</p>
        {dispute.resolutionNote ? (
          <p className="whitespace-pre-wrap text-muted-foreground">Why: {dispute.resolutionNote}</p>
        ) : null}
      </div>
    </section>
  );
}

function ShipmentPanel({
  shipment,
  deliveryFee,
  currency,
}: {
  shipment: OrderShipment;
  deliveryFee: number;
  currency: string;
}) {
  const deliveryTime = describeDeliveryWindow(
    shipment.estimatedDaysMin,
    shipment.estimatedDaysMax,
  );
  return (
    <section className="overflow-hidden border border-border/70 bg-card shadow-sm">
      <div className="border-b border-border/60 px-4 py-3 sm:px-5">
        <h2 className="font-display text-lg font-semibold">Delivery</h2>
      </div>
      <dl className="grid gap-3 px-4 py-4 text-sm sm:grid-cols-2 sm:px-5">
        <div>
          <dt className="text-muted-foreground">Delivery fee</dt>
          <dd className="font-medium">
            {formatPrice(deliveryFee, currency)}
            {shipment.deliveryZoneName ? ` (${shipment.deliveryZoneName})` : ""}
          </dd>
        </div>
        {deliveryTime ? (
          <div>
            <dt className="text-muted-foreground">Delivery time</dt>
            <dd className="font-medium">{deliveryTime}</dd>
          </div>
        ) : null}
        {shipment.carrier ? (
          <>
            <div>
              <dt className="text-muted-foreground">Carrier</dt>
              <dd className="font-medium">{shipment.carrier}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Tracking number</dt>
              <dd className="font-medium">{shipment.trackingReference || "None given"}</dd>
            </div>
          </>
        ) : null}
        {shipment.shippedAt ? (
          <div>
            <dt className="text-muted-foreground">Shipped</dt>
            <dd>{formatDate(shipment.shippedAt)}</dd>
          </div>
        ) : null}
        {shipment.deliveredAt ? (
          <div>
            <dt className="text-muted-foreground">Delivered</dt>
            <dd>
              {formatDate(shipment.deliveredAt)}
              {shipment.deliveredConfirmedBy ? (
                <span className="block text-xs text-muted-foreground">
                  {DELIVERY_CONFIRMED_BY[shipment.deliveredConfirmedBy]}
                </span>
              ) : null}
            </dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}

function ShipForm({
  onShip,
  onCancel,
}: {
  onShip: (shipping: ShippingDetails) => void;
  onCancel: () => void;
}) {
  const [carrier, setCarrier] = useState("");
  const [trackingReference, setTrackingReference] = useState("");

  return (
    <form
      className="mt-4 flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onShip({
          carrier: carrier.trim(),
          trackingReference: trackingReference.trim() || null,
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="ship-carrier">Carrier</Label>
        <Input
          id="ship-carrier"
          required
          autoFocus
          maxLength={64}
          placeholder="e.g. GIG Logistics, own rider"
          value={carrier}
          onChange={(event) => setCarrier(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="ship-tracking">Tracking number (optional)</Label>
        <Input
          id="ship-tracking"
          maxLength={64}
          value={trackingReference}
          onChange={(event) => setTrackingReference(event.target.value)}
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!carrier.trim()}>
          Mark as shipped
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const hasReadOrder = usePrivilege("READ_ORDER");
  const hasUpdateOrder = usePrivilege("UPDATE_ORDER");

  const query = useQuery<BaseResponse<StoreOrderDetail>>({
    queryKey: storeOrderKeys.detail(orderId),
    queryFn: () => apiFetch(readStoreOrderById(orderId)),
    enabled: hasReadOrder && Boolean(orderId),
  });

  const order = query.data?.data;
  const currentStatus = order?.status.trim().toUpperCase() ?? "";
  const fulfillmentType = order?.fulfillmentAddress?.fulfillmentType ?? "DELIVERY";
  const paymentStatus = order?.paymentStatus;
  const paymentBlockedMessage = getSellerPaymentBlockedMessage(paymentStatus);
  const canUpdateStatus = order
    ? canUpdateOrderStatus(order.status, fulfillmentType, paymentStatus)
    : false;
  const nextStatuses = order
    ? nextOrderStatuses(currentStatus, fulfillmentType)
    : [];

  const statusMutation = useUpdateStoreOrderStatus();
  const [shipping, setShipping] = useState(false);
  const confirm = useConfirm();

  async function cancelOrder() {
    const paid = paymentStatus === "PAID" || paymentStatus === "PARTIALLY_REFUNDED";
    const confirmed = await confirm({
      title: "Cancel this order?",
      description: paid
        ? "The customer gets their money back and the books go back into your stock. This can't be undone."
        : "The books go back into your stock. This can't be undone.",
      confirmLabel: "Cancel order",
      cancelLabel: "Keep order",
      destructive: true,
    });
    if (confirmed) {
      statusMutation.mutate({ orderId, status: "CANCELLED" });
    }
  }

  if (!hasReadOrder) {
    return (
      <p className="text-sm text-muted-foreground">
        You don&apos;t have permission to view orders.
      </p>
    );
  }

  if (query.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading order…</p>;
  }

  if (!order) {
    return (
      <p className="text-sm text-muted-foreground">Order not found.</p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {order.reference}
          </h1>
          <p className="text-muted-foreground text-sm">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Your total</p>
          <p className="text-xl font-semibold">
            {formatPrice(Number(order.totalAmount), order.currency)}
          </p>
          {Number(order.deliveryFeeAmount ?? 0) > 0 ? (
            <p className="text-muted-foreground text-xs">
              Includes{" "}
              {formatPrice(Number(order.deliveryFeeAmount), order.currency)}{" "}
              delivery
            </p>
          ) : null}
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Line items</p>
          <p className="text-xl font-semibold">{order.itemCount}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Currency</p>
          <p className="text-xl font-semibold">{order.currency}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Payment</p>
          <div className="mt-1">
            <StatusBadge
              status={order.paymentStatus}
              label={getSellerPaymentStatusBadgeLabel(order.paymentStatus)}
              showIcon={false}
            />
          </div>
        </div>
      </div>

      {paymentBlockedMessage ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          {paymentBlockedMessage}
        </p>
      ) : null}

      <DeadlineNotice
        status={currentStatus}
        fulfillBy={order.fulfillBy}
        autoCancelAt={order.autoCancelAt}
        deliverBy={order.deliverBy}
        pickup={fulfillmentType === "PICKUP"}
      />

      {hasUpdateOrder && canUpdateStatus ? (
        <div className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Update status</p>
            <Select
              disabled={statusMutation.isPending}
              value={currentStatus}
              onValueChange={(value) => {
                if (value === currentStatus) return;
                if (value === "SHIPPED") {
                  setShipping(true);
                  return;
                }
                if (value === "CANCELLED") {
                  void cancelOrder();
                  return;
                }
                statusMutation.mutate({
                  orderId,
                  status: value as OrderFulfillmentStatus,
                });
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Choose next status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={currentStatus} disabled>
                  {statusLabel(currentStatus)}
                </SelectItem>
                {nextStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {statusLabel(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : null}

      {order.fulfillmentAddress ? (
        <FulfillmentAddressPanel address={order.fulfillmentAddress} />
      ) : null}

      {order.shipment ? (
        <ShipmentPanel
          shipment={order.shipment}
          deliveryFee={Number(order.deliveryFeeAmount ?? 0)}
          currency={order.currency}
        />
      ) : null}

      {order.dispute ? <DisputePanel dispute={order.dispute} /> : null}

      <div className="space-y-3">
        <h2 className="text-lg font-medium">Your items</h2>
        <ul className="rounded-lg border px-4">
          {order.items.map((item) => (
            <OrderLineItem
              key={item.id}
              item={item}
              currency={order.currency}
            />
          ))}
        </ul>
      </div>

      <Dialog open={shipping} onOpenChange={setShipping}>
        {shipping ? (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ship this order</DialogTitle>
              <DialogDescription>
                Record who is delivering it and the tracking number, if there is one.
              </DialogDescription>
            </DialogHeader>
            <ShipForm
              onShip={(details) => {
                setShipping(false);
                statusMutation.mutate({
                  orderId,
                  status: "SHIPPED",
                  shipping: details,
                });
              }}
              onCancel={() => setShipping(false)}
            />
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}

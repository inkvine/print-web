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
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format-price";
import { describeDeliveryWindow } from "@/lib/api/delivery-zone";
import {
  SellerOrderDetail,
  OrderFulfillmentStatus,
  OrderShipment,
  ShippingDetails,
  readSellerOrderById,
} from "@/lib/api/order";
import { sellerOrderKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import { canUpdateOrderStatus, getSellerPaymentBlockedMessage, getSellerPaymentStatusBadgeLabel, nextOrderStatuses } from "@/lib/order-status";
import { useUpdateSellerOrderStatus } from "@/lib/hooks/use-update-seller-order-status";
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

function lineTotal(item: SellerOrderDetail["items"][number]): number {
  return Number(item.unit_price) * item.quantity;
}

function OrderLineItem({
  item,
  currency,
}: {
  item: SellerOrderDetail["items"][number];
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
          <div className="flex h-full items-center justify-center px-1 text-center text-[10px] leading-tight text-muted-foreground">
            No cover
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">{item.book_title}</p>
        {item.author_names.length > 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {item.author_names.join(", ")}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-muted-foreground">
          {formatPrice(Number(item.unit_price), currency)} ×{" "}
          {item.quantity}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold sm:text-right">
        {formatPrice(lineTotal(item), currency)}
      </p>
    </li>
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
    shipment.estimated_days_min,
    shipment.estimated_days_max,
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
            {shipment.delivery_zone_name ? ` (${shipment.delivery_zone_name})` : ""}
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
              <dd className="font-medium">{shipment.tracking_reference || "None given"}</dd>
            </div>
          </>
        ) : null}
        {shipment.shipped_at ? (
          <div>
            <dt className="text-muted-foreground">Shipped</dt>
            <dd>{formatDate(shipment.shipped_at)}</dd>
          </div>
        ) : null}
        {shipment.delivered_at ? (
          <div>
            <dt className="text-muted-foreground">Delivered</dt>
            <dd>{formatDate(shipment.delivered_at)}</dd>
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
          tracking_reference: trackingReference.trim() || null,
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

  const query = useQuery<BaseResponse<SellerOrderDetail>>({
    queryKey: sellerOrderKeys.detail(orderId),
    queryFn: () => apiFetch(readSellerOrderById(orderId)),
    enabled: hasReadOrder && Boolean(orderId),
  });

  const order = query.data?.data;
  const currentStatus = order?.status.trim().toUpperCase() ?? "";
  const fulfillmentType = order?.fulfillment_address?.fulfillment_type ?? "DELIVERY";
  const paymentStatus = order?.payment_status ?? "NONE";
  const paymentBlockedMessage = getSellerPaymentBlockedMessage(paymentStatus);
  const canUpdateStatus = order
    ? canUpdateOrderStatus(order.status, fulfillmentType, paymentStatus)
    : false;
  const nextStatuses = order
    ? nextOrderStatuses(currentStatus, fulfillmentType)
    : [];

  const statusMutation = useUpdateSellerOrderStatus();
  const [shipping, setShipping] = useState(false);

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
            Placed {formatDate(order.created_at)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Your total</p>
          <p className="text-xl font-semibold">
            {formatPrice(Number(order.total_amount), order.currency)}
          </p>
          {Number(order.delivery_fee_amount ?? 0) > 0 ? (
            <p className="text-muted-foreground text-xs">
              Includes{" "}
              {formatPrice(Number(order.delivery_fee_amount), order.currency)}{" "}
              delivery
            </p>
          ) : null}
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Line items</p>
          <p className="text-xl font-semibold">{order.item_count}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Currency</p>
          <p className="text-xl font-semibold">{order.currency}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Payment</p>
          <div className="mt-1">
            <StatusBadge
              status={paymentStatus}
              label={getSellerPaymentStatusBadgeLabel(paymentStatus)}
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

      {order.fulfillment_address ? (
        <FulfillmentAddressPanel address={order.fulfillment_address} />
      ) : null}

      {order.shipment ? (
        <ShipmentPanel
          shipment={order.shipment}
          deliveryFee={Number(order.delivery_fee_amount ?? 0)}
          currency={order.currency}
        />
      ) : null}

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

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/confirm-dialog-provider";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatOrderPlacedDate } from "@/lib/customer-order-display";
import { cancelStoreOrder, confirmDelivery, type StoreOrder } from "@customer/api";

type Props = {
  orderId: string;
  fulfillmentType: string;
  storeOrders: StoreOrder[];
};

/** Where each store's part of the order is, a way to say it arrived, and a way out when
 *  it's late. */
export function OrderDeliveriesPanel({ orderId, fulfillmentType, storeOrders }: Props) {
  if (storeOrders.length === 0) {
    return null;
  }
  const pickup = fulfillmentType === "PICKUP";

  return (
    <section className="overflow-hidden border border-border/70 bg-card shadow-sm">
      <div className="border-b border-border/60 px-4 py-3 sm:px-5">
        <h2 className="font-display text-lg font-semibold">{pickup ? "Pickup" : "Delivery"}</h2>
      </div>
      <ul className="divide-y divide-border/60">
        {storeOrders.map((storeOrder) => (
          <li
            key={storeOrder.id}
            className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{storeOrder.storeName}</span>
                <StatusBadge status={storeOrder.status} />
              </div>
              <DeliveryProgress storeOrder={storeOrder} pickup={pickup} />
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {storeOrder.canConfirmDelivery ? (
                <ConfirmDeliveryButton
                  orderId={orderId}
                  storeOrder={storeOrder}
                  pickup={pickup}
                />
              ) : null}
              {isLateUnshipped(storeOrder) ? (
                <CancelLateButton orderId={orderId} storeOrder={storeOrder} />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Due, and the seller hasn't marked it shipped (or ready for pickup). */
function isLateUnshipped(storeOrder: StoreOrder): boolean {
  return (
    (storeOrder.status === "PLACED" || storeOrder.status === "CONFIRMED") &&
    !!storeOrder.fulfillBy &&
    new Date(storeOrder.fulfillBy) <= new Date()
  );
}

function DeliveryProgress({ storeOrder, pickup }: { storeOrder: StoreOrder; pickup: boolean }) {
  const shipment = storeOrder.shipment;
  const due = storeOrder.fulfillBy ? formatOrderPlacedDate(storeOrder.fulfillBy) : null;
  const lines: string[] = [];

  switch (storeOrder.status) {
    case "PLACED":
    case "CONFIRMED":
      if (isLateUnshipped(storeOrder)) {
        lines.push(`It was due by ${due}.`);
        lines.push(
          pickup
            ? "Collected it already? Tell us so the seller is aware. If not, you can cancel it."
            : "Got it already? Tell us so the seller is aware. If not, you can cancel it.",
        );
      } else if (due) {
        lines.push(pickup ? `Ready for pickup by ${due}` : `Expected by ${due}`);
      }
      if (storeOrder.autoCancelAt) {
        lines.push(
          `If it isn't ${pickup ? "ready" : "sent"} by ${formatOrderPlacedDate(storeOrder.autoCancelAt)}, we'll cancel it and refund you.`,
        );
      }
      break;
    case "SHIPPED":
      if (shipment?.shippedAt) {
        lines.push(
          shipment.carrier
            ? `Shipped ${formatOrderPlacedDate(shipment.shippedAt)} with ${shipment.carrier}`
            : `Shipped ${formatOrderPlacedDate(shipment.shippedAt)}`,
        );
      }
      if (shipment?.trackingReference) lines.push(`Tracking number ${shipment.trackingReference}`);
      if (storeOrder.fulfillBy && new Date(storeOrder.fulfillBy) <= new Date()) {
        lines.push(`It was due by ${due}. If it hasn't arrived, report it below.`);
      } else if (due) {
        lines.push(`Expected by ${due}`);
      }
      if (storeOrder.deliverBy) {
        lines.push(
          `If nobody marks it delivered, it counts as delivered on ${formatOrderPlacedDate(storeOrder.deliverBy)}.`,
        );
      }
      break;
    case "DELIVERED":
      if (shipment?.deliveredAt) {
        lines.push(`Delivered ${formatOrderPlacedDate(shipment.deliveredAt)}`);
      }
      if (shipment?.deliveredConfirmedBy === "CUSTOMER") {
        lines.push("You confirmed it arrived.");
      } else if (shipment?.deliveredConfirmedBy === "SELLER") {
        lines.push(`${storeOrder.storeName} marked it delivered.`);
      } else if (shipment?.deliveredConfirmedBy === "SYSTEM") {
        lines.push("It now counts as delivered.");
      }
      break;
    case "CANCELLED":
      if (storeOrder.refundStatus === "SENT") {
        lines.push("Cancelled and refunded. It can take a few days to reach your account.");
      } else if (storeOrder.refundStatus === "PENDING") {
        lines.push("Cancelled. Your refund is being processed.");
      } else {
        lines.push("Cancelled.");
      }
      break;
  }

  if (lines.length === 0) {
    return null;
  }
  return (
    <div className="space-y-0.5 text-sm text-muted-foreground">
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

function ConfirmDeliveryButton({
  orderId,
  storeOrder,
  pickup,
}: {
  orderId: string;
  storeOrder: StoreOrder;
  pickup: boolean;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    const confirmed = await confirm({
      title: pickup
        ? `Collected your books from ${storeOrder.storeName}?`
        : `Got your books from ${storeOrder.storeName}?`,
      description:
        "Confirming tells us you have them, so the seller is paid sooner. You'll have a couple of days to report a problem with the books.",
      confirmLabel: pickup ? "Yes, I collected them" : "Yes, I got them",
      cancelLabel: "Not yet",
    });
    if (!confirmed) return;

    setPending(true);
    try {
      await confirmDelivery(orderId, storeOrder.id);
      toast.success("Thanks for confirming");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not confirm. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button type="button" size="sm" disabled={pending} onClick={handleConfirm}>
      {pending ? "Confirming…" : pickup ? "I collected it" : "I received it"}
    </Button>
  );
}

function CancelLateButton({ orderId, storeOrder }: { orderId: string; storeOrder: StoreOrder }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, setPending] = useState(false);

  async function handleCancel() {
    const confirmed = await confirm({
      title: `Cancel ${storeOrder.storeName}'s part?`,
      description:
        "You'll be refunded for these books and their delivery. The rest of your order carries on.",
      confirmLabel: "Cancel and refund",
      cancelLabel: "Keep waiting",
      destructive: true,
    });
    if (!confirmed) return;

    setPending(true);
    try {
      await cancelStoreOrder(orderId, storeOrder.id);
      toast.success("Cancelled. Your refund is on its way.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={handleCancel}
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
    >
      {pending ? "Cancelling…" : "Cancel and refund"}
    </Button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/confirm-dialog-provider";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { cancelStoreOrder, confirmDelivery } from "@customer/api";

/** A button with the outline of one cut by hand: for a second choice beside an ink one. */
export const OUTLINE_BUTTON =
  "worn-btn border-[1.5px] border-foreground bg-transparent font-bold hover:bg-[var(--surface-hover)] hover:text-foreground";

/** "I received it": tells us the parcel arrived, so the store is paid sooner. */
export function ConfirmDeliveryButton({
  orderId,
  storeOrderId,
  storeName,
  pickup,
}: {
  orderId: string;
  storeOrderId: string;
  storeName: string;
  pickup: boolean;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    const confirmed = await confirm({
      title: pickup
        ? `Collected your books from ${storeName}?`
        : `Got your books from ${storeName}?`,
      description:
        "Confirming tells us you have them, so the store is paid sooner. You can still report a problem with the books for 4 days after delivery.",
      confirmLabel: pickup ? "Yes, I collected them" : "Yes, I got them",
      cancelLabel: "Not yet",
    });
    if (!confirmed) return;

    setPending(true);
    try {
      await confirmDelivery(orderId, storeOrderId);
      toast.success("Thanks for confirming");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not confirm. Try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      className="worn-btn font-bold"
      disabled={pending}
      onClick={handleConfirm}
    >
      {pending ? "Confirming…" : pickup ? "I collected it" : "I received it"}
    </Button>
  );
}

/** For a parcel that's late and not sent: cancel it and be refunded; the rest carries on. */
export function CancelLateButton({
  orderId,
  storeOrderId,
  storeName,
}: {
  orderId: string;
  storeOrderId: string;
  storeName: string;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, setPending] = useState(false);

  async function handleCancel() {
    const confirmed = await confirm({
      title: `Cancel the parcel from ${storeName}?`,
      description:
        "You'll be refunded for these books and their delivery. The rest of your order carries on.",
      confirmLabel: "Cancel and refund",
      cancelLabel: "Keep waiting",
      destructive: true,
    });
    if (!confirmed) return;

    setPending(true);
    try {
      await cancelStoreOrder(orderId, storeOrderId);
      toast.success("Cancelled. Your refund is on its way.");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not cancel. Try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={OUTLINE_BUTTON}
      disabled={pending}
      onClick={handleCancel}
    >
      {pending ? "Cancelling…" : "Cancel and refund"}
    </Button>
  );
}

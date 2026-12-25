import { StatusBadge } from "@/components/status-badge";
import type { OrderDispute, StoreOrder } from "@customer/api";
import { DISPUTE_REASON_LABELS, formatOrderPlacedDate } from "@/lib/customer-order-display";

type Props = {
  disputes: OrderDispute[];
  storeOrders?: StoreOrder[];
};

/** What was decided, and why, as the customer was emailed it. */
function Decision({ dispute }: { dispute: OrderDispute }) {
  if (dispute.disputeStatus === "OPEN") {
    return (
      <p className="text-sm text-muted-foreground">
        We&apos;re looking into it and decide within 3 days of your report. If we haven&apos;t
        decided by then, you&apos;re refunded.
      </p>
    );
  }
  const refunded = dispute.disputeStatus === "RESOLVED_REFUND";
  return (
    <div className="space-y-1 rounded-md bg-muted/40 px-3 py-2 text-sm">
      <p className="font-medium">
        {refunded ? "Decided in your favour: you're refunded and keep the books." : "Not refunded."}
      </p>
      {dispute.resolutionNote ? (
        <p className="whitespace-pre-wrap text-muted-foreground">Why: {dispute.resolutionNote}</p>
      ) : null}
    </div>
  );
}

export function OrderDisputesPanel({ disputes, storeOrders }: Props) {
  if (disputes.length === 0) {
    return null;
  }

  const storeNameById = new Map(
    (storeOrders ?? []).map((child) => [child.id, child.storeName]),
  );

  return (
    <section className="overflow-hidden border border-border/70 bg-card shadow-sm">
      <div className="border-b border-border/60 px-4 py-3 sm:px-5">
        <h2 className="font-display text-lg font-semibold">Disputes</h2>
      </div>
      <ul className="divide-y divide-border/60">
        {disputes.map((dispute) => {
          const storeName = storeNameById.get(dispute.storeOrderId);
          return (
            <li key={dispute.id} className="space-y-2 px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={dispute.disputeStatus} />
                {storeName ? (
                  <span className="text-sm font-medium">{storeName}</span>
                ) : null}
                <span className="text-xs text-muted-foreground">
                  Opened {formatOrderPlacedDate(dispute.createdAt)}
                </span>
                {dispute.resolvedAt ? (
                  <span className="text-xs text-muted-foreground">
                    · Resolved {formatOrderPlacedDate(dispute.resolvedAt)}
                  </span>
                ) : null}
              </div>
              <p className="text-sm font-medium">{DISPUTE_REASON_LABELS[dispute.reason]}</p>
              {dispute.details ? (
                <p className="text-sm text-foreground whitespace-pre-wrap">{dispute.details}</p>
              ) : null}
              <Decision dispute={dispute} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

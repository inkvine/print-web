"use client";

import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorToast } from "@/lib/api";
import {
  readOpenDisputes,
  resolveDispute,
  type DisputeDecision,
  type StaffDispute,
} from "@/lib/api/disputes";
import { disputeKeys } from "@/lib/api/query-keys";
import { DISPUTE_REASON_LABELS } from "@/lib/customer-order-display";
import { formatPrice } from "@/lib/format-price";
import { useApiMutation } from "@/lib/hooks/useApiMutation";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { PaginatedResponse } from "@/lib/model";
import { DecisionDialog } from "../_components/decision-dialog";

type Decision = { dispute: StaffDispute; action: DisputeDecision };

const DAY_MS = 24 * 60 * 60 * 1000;

const CONFIRMED_BY: Record<string, string> = {
  STORE: "the store",
  CUSTOMER: "the customer",
  SYSTEM: "the system",
};

function money(dispute: StaffDispute): string {
  return formatPrice(Number(dispute.amount), dispute.currency);
}

function when(value: string): string {
  return new Date(value).toLocaleString();
}

function dialogText(decision: Decision) {
  const { dispute } = decision;
  if (decision.action === "REFUND") {
    return {
      title: `Refund ${dispute.customerName} for ${dispute.orderReference}?`,
      description: `${dispute.storeName}'s part of the order is cancelled and ${money(dispute)} goes back to ${dispute.customerName}, delivery included. The store's stock isn't changed.`,
      confirmLabel: "Refund",
      destructive: false,
    };
  }
  const shipped =
    dispute.storeOrderStatus === "SHIPPED" ? " The order is marked delivered." : "";
  return {
    title: `Pay ${dispute.storeName} for ${dispute.orderReference}?`,
    description: `The dispute is closed and ${dispute.storeName} is paid on its usual payout date, or on the next run if that has passed.${shipped}`,
    confirmLabel: "Pay the store",
    destructive: false,
  };
}

export default function AdminDisputesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [now] = useState(() => Date.now());
  const [decision, setDecision] = useState<Decision | null>(null);
  const disputes = useApiQuery<PaginatedResponse<StaffDispute>>(
    disputeKeys.openPage(page),
    readOpenDisputes(page),
  );
  const rows = disputes.data?.data ?? [];
  const pagination = disputes.data?.pagination;

  const resolve = useApiMutation({
    onSuccess: () => {
      toast.success("Decision saved");
      setDecision(null);
      void queryClient.invalidateQueries({ queryKey: disputeKeys.open });
    },
    onError: (error: Error) => apiErrorToast(error, "Couldn't save the decision"),
  });

  const text = decision ? dialogText(decision) : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Disputes</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Customers who say something went wrong with their order. The store isn&apos;t paid
          while a dispute is open. Hear both sides first: each dispute has the
          customer&apos;s and the store owner&apos;s email. Every decision needs a note and
          is kept with who made it.
        </p>
      </div>

      {disputes.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : disputes.error ? (
        <p className="text-sm text-destructive">Couldn&apos;t load the disputes.</p>
      ) : rows.length ? (
        <section className="space-y-3">
          <h2 className="font-medium">
            Open ({pagination?.totalResults ?? rows.length}), oldest first
          </h2>
          {rows.map((dispute) => (
            <DisputeCard
              key={dispute.id}
              dispute={dispute}
              now={now}
              onDecide={(action) => setDecision({ dispute, action })}
            />
          ))}
          {pagination && pagination.totalPages > 1 ? (
            <div className="flex items-center gap-2 text-sm">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <span className="text-muted-foreground">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </section>
      ) : (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          No open disputes.
        </p>
      )}

      {decision && text ? (
        <DecisionDialog
          key={`${decision.dispute.id}-${decision.action}`}
          open
          onOpenChange={(open) => {
            if (!open) setDecision(null);
          }}
          title={text.title}
          description={text.description}
          confirmLabel={text.confirmLabel}
          destructive={text.destructive}
          pending={resolve.isPending}
          notePlaceholder="What you checked (tracking, photos) and why you decided this."
          onConfirm={(note) =>
            resolve.mutate(resolveDispute(decision.dispute.id, { action: decision.action, note }))
          }
        >
          <p className="text-sm text-muted-foreground">
            The customer and the store are emailed this note with the decision, and see it on their
            order pages. Write it for them.
          </p>
        </DecisionDialog>
      ) : null}
    </div>
  );
}

function DisputeCard({
  dispute,
  now,
  onDecide,
}: {
  dispute: StaffDispute;
  now: number;
  onDecide: (action: DisputeDecision) => void;
}) {
  const days = Math.floor((now - new Date(dispute.openedAt).getTime()) / DAY_MS);
  const pickup = dispute.fulfillmentType === "PICKUP";
  const completed = dispute.completedAt
    ? `${when(dispute.completedAt)}${
        dispute.deliveredConfirmedBy
          ? `, marked by ${CONFIRMED_BY[dispute.deliveredConfirmedBy] ?? dispute.deliveredConfirmedBy.toLowerCase()}`
          : ""
      }`
    : "Not recorded";

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{dispute.orderReference}</span>
        <span className="text-muted-foreground">{dispute.storeName}</span>
        <StatusBadge status={dispute.storeOrderStatus} />
        <Badge variant="outline">{money(dispute)}</Badge>
        <span className="text-sm text-muted-foreground">
          Open {days < 1 ? "since today" : `${days} day${days === 1 ? "" : "s"}`}
        </span>
      </div>

      <div className="rounded-md bg-muted/30 p-3 text-sm">
        <p>
          <span className="text-muted-foreground">Customer says: </span>
          <span className="font-medium">{DISPUTE_REASON_LABELS[dispute.reason]}</span>
        </p>
        {dispute.details ? <p className="mt-1 whitespace-pre-line">“{dispute.details}”</p> : null}
      </div>

      <dl className="grid gap-1 text-sm sm:grid-cols-[12rem_1fr]">
        <Row label="Customer">
          {dispute.customerName} ·{" "}
          <a className="underline" href={`mailto:${dispute.customerEmail}`}>
            {dispute.customerEmail}
          </a>
        </Row>
        <Row label="Store">
          {dispute.storeName}
          {dispute.storeEmail ? (
            <>
              {" "}
              ·{" "}
              <a className="underline" href={`mailto:${dispute.storeEmail}`}>
                {dispute.storeEmail}
              </a>
            </>
          ) : null}
        </Row>
        <Row label="Books">
          {dispute.items.length
            ? dispute.items.map((item) => `${item.quantity} × ${item.title}`).join(", ")
            : "None recorded"}
        </Row>
        {pickup ? (
          <Row label="Collected">{completed}</Row>
        ) : (
          <>
            <Row label="Shipped">
              {dispute.shippedAt ? when(dispute.shippedAt) : "Not recorded"}
              {dispute.carrier ? ` with ${dispute.carrier}` : ""}
              {dispute.trackingReference ? `, tracking ${dispute.trackingReference}` : ""}
            </Row>
            <Row label="Delivered">{completed}</Row>
          </>
        )}
        <Row label="Opened">{when(dispute.openedAt)}</Row>
      </dl>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onDecide("REFUND")}>
          Refund the customer
        </Button>
        <Button size="sm" variant="outline" onClick={() => onDecide("RELEASE")}>
          Pay the store
        </Button>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </>
  );
}

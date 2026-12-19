"use client";

import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorToast } from "@/lib/api";
import { refundKeys } from "@/lib/api/query-keys";
import {
  readStuckRefunds,
  resolveStuckRefund,
  type RefundAction,
  type RefundActionResult,
  type RefundReason,
  type StuckRefund,
} from "@/lib/api/refunds";
import { formatPrice } from "@/lib/format-price";
import { useApiMutation } from "@/lib/hooks/useApiMutation";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { BaseResponse } from "@/lib/model";
import { DecisionDialog } from "../_components/decision-dialog";

type Decision = { refund: StuckRefund; action: RefundAction };

const REASON_LABELS: Record<RefundReason, string> = {
  CANCELLED: "Order cancelled",
  DISPUTE: "Dispute decided for the customer",
  SOLD_OUT: "Sold out while the customer paid",
  DUPLICATE: "Charged twice for one order",
  WRONG_AMOUNT: "Charged the wrong amount",
};

const STEP_LABELS: Record<StuckRefund["step"], string> = {
  CLAWBACK: "Taking the store's share back from its payout subaccount",
  REFUND: "Refunding the customer's charge",
};

function money(refund: StuckRefund): string {
  return formatPrice(Number(refund.amount), refund.currency);
}

function chargeLabel(refund: StuckRefund): string {
  return refund.providerChargeId
    ? `${refund.paymentReference} · Flutterwave id ${refund.providerChargeId}`
    : refund.paymentReference;
}

function dialogText(decision: Decision) {
  const { refund } = decision;
  const step = STEP_LABELS[refund.step].toLowerCase();
  if (decision.action === "RETRY") {
    return {
      title: `Send the ${money(refund)} refund for ${refund.orderReference} again?`,
      description: `Flutterwave is asked again: ${step}. If it refuses, the refund stays here.`,
      confirmLabel: "Send again",
      destructive: false,
    };
  }
  return {
    title: `Mark this step done for ${refund.orderReference}?`,
    description:
      refund.step === "CLAWBACK"
        ? "Records that the store's share was taken back another way. The customer's refund is then sent straight away."
        : `Records that the customer got their ${money(refund)} back another way, and closes the refund.`,
    confirmLabel: "Mark done",
    destructive: false,
  };
}

export default function AdminRefundsPage() {
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState<Decision | null>(null);
  const stuck = useApiQuery<BaseResponse<StuckRefund[]>>(refundKeys.stuck, readStuckRefunds());
  const rows = stuck.data?.data ?? [];

  const act = useApiMutation<BaseResponse<RefundActionResult>>({
    onSuccess: (response) => {
      const result = response.data;
      if (result.refunded) {
        toast.success("Refunded");
      } else if (result.error) {
        toast.error(`Still stuck: ${result.error}`);
      } else {
        toast.message("Sent. Waiting for Flutterwave's answer.");
      }
      setDecision(null);
      void queryClient.invalidateQueries({ queryKey: refundKeys.stuck });
    },
    onError: (error: Error) => apiErrorToast(error, "Couldn't save that"),
  });

  const text = decision ? dialogText(decision) : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Stuck refunds</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Refunds the escrow job stopped on: Flutterwave refused them too many times, or never
          answered. Look each one up in Flutterwave&apos;s dashboard first. A refund that got
          no answer may already have gone through, and sending it again could pay twice. If you
          did it another way, such as a bank transfer, mark it done with a note saying how.
          Every action is kept with who took it.
        </p>
      </div>

      {stuck.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : stuck.error ? (
        <p className="text-sm text-destructive">Couldn&apos;t load the refunds.</p>
      ) : rows.length ? (
        <section className="space-y-3">
          <h2 className="font-medium">Waiting ({rows.length}), longest first</h2>
          {rows.map((refund) => (
            <RefundCard
              key={refund.id}
              refund={refund}
              onAct={(action) => setDecision({ refund, action })}
            />
          ))}
        </section>
      ) : (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          No stuck refunds.
        </p>
      )}

      {decision && text ? (
        <DecisionDialog
          key={`${decision.refund.id}-${decision.action}`}
          open
          onOpenChange={(open) => {
            if (!open) setDecision(null);
          }}
          title={text.title}
          description={text.description}
          confirmLabel={text.confirmLabel}
          destructive={text.destructive}
          pending={act.isPending}
          noteRequired={decision.action === "DONE"}
          notePlaceholder={
            decision.action === "DONE"
              ? "How it was done, e.g. the bank transfer's reference."
              : "Why it's safe to send again, e.g. what the dashboard shows."
          }
          onConfirm={(note) =>
            act.mutate(
              resolveStuckRefund(decision.refund.id, {
                action: decision.action,
                note: note || undefined,
              }),
            )
          }
        >
          {decision.action === "RETRY" && decision.refund.stuckBecause === "NO_ANSWER" ? (
            <p className="rounded-md border border-destructive/40 p-3 text-sm text-destructive">
              Flutterwave never answered the last attempt. Only send it again if their dashboard
              shows it didn&apos;t go through.
            </p>
          ) : null}
        </DecisionDialog>
      ) : null}
    </div>
  );
}

function RefundCard({
  refund,
  onAct,
}: {
  refund: StuckRefund;
  onAct: (action: RefundAction) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{refund.orderReference}</span>
        <span className="text-muted-foreground">{refund.storeName ?? "Whole charge"}</span>
        <Badge variant="outline">{money(refund)}</Badge>
        <Badge variant={refund.stuckBecause === "NO_ANSWER" ? "destructive" : "secondary"}>
          {refund.stuckBecause === "NO_ANSWER"
            ? "No answer: may have gone through"
            : `Refused ${refund.attempts} time${refund.attempts === 1 ? "" : "s"}`}
        </Badge>
      </div>

      <dl className="grid gap-1 text-sm sm:grid-cols-[12rem_1fr]">
        <Row label="Why refunded">{REASON_LABELS[refund.reason]}</Row>
        <Row label="Stuck at">{STEP_LABELS[refund.step]}</Row>
        <Row label="Charge">{chargeLabel(refund)}</Row>
        {refund.error ? <Row label="Flutterwave said">{refund.error}</Row> : null}
        <Row label="Since">{new Date(refund.since).toLocaleString()}</Row>
      </dl>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onAct("RETRY")}>
          Send again
        </Button>
        <Button size="sm" variant="outline" onClick={() => onAct("DONE")}>
          Mark done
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

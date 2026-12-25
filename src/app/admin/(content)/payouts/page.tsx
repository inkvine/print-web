"use client";

import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorToast } from "@/lib/api";
import {
  readStuckPayouts,
  resolveStuckPayout,
  type PayoutAction,
  type PayoutActionResult,
  type StuckPayout,
} from "@/lib/api/payouts";
import { payoutKeys } from "@/lib/api/query-keys";
import { formatPrice } from "@/lib/format-price";
import { useApiMutation } from "@/lib/hooks/useApiMutation";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { BaseResponse } from "@/lib/model";
import { DecisionDialog } from "../_components/decision-dialog";

type Decision = { payout: StuckPayout; action: PayoutAction };

function money(payout: StuckPayout): string {
  return formatPrice(payout.amount, payout.currency);
}

function accountLabel(payout: StuckPayout): string {
  if (!payout.accountLast4) return "None: the store has no payout account";
  return `${payout.accountName ?? "Account"} · ending ${payout.accountLast4} · bank ${payout.bankCode}`;
}

function transferLabel(payout: StuckPayout): string | null {
  if (!payout.reference) return null;
  return payout.providerTransferId
    ? `${payout.reference} · Flutterwave id ${payout.providerTransferId}`
    : payout.reference;
}

function dialogText(decision: Decision) {
  const { payout } = decision;
  if (decision.action === "RETRY") {
    return {
      title: `Pay ${payout.storeName} ${money(payout)} again?`,
      description: `A new transfer goes to the account the store is paid into now (${accountLabel(payout)}). If Flutterwave refuses it, the payout stays here.`,
      confirmLabel: "Send again",
    };
  }
  return {
    title: `Mark ${payout.storeName}'s payout for ${payout.orderReference} paid?`,
    description: `Records that the store got its ${money(payout)} another way, or that the transfer went through after all. Nothing more is sent.`,
    confirmLabel: "Mark paid",
  };
}

export default function AdminPayoutsPage() {
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState<Decision | null>(null);
  const stuck = useApiQuery<BaseResponse<StuckPayout[]>>(payoutKeys.stuck, readStuckPayouts());
  const rows = stuck.data?.data ?? [];

  const act = useApiMutation<BaseResponse<PayoutActionResult>>({
    onSuccess: (response) => {
      const result = response.data;
      if (result.released) {
        toast.success("Marked paid");
      } else if (result.sent) {
        toast.success("Sent. It's paid once Flutterwave confirms the transfer.");
      } else if (result.error) {
        toast.error(`Still stuck: ${result.error}`);
      } else {
        toast.message("No answer from Flutterwave yet. It's checked again within a day.");
      }
      setDecision(null);
      void queryClient.invalidateQueries({ queryKey: payoutKeys.stuck });
    },
    onError: (error: Error) => apiErrorToast(error, "Couldn't save that"),
  });

  const text = decision ? dialogText(decision) : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Stuck payouts</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Store payouts the escrow job stopped on: the transfer failed too many times, or a
          transfer with its reference already exists. Look each one up in Flutterwave&apos;s
          dashboard first. The store has been emailed to check its payout account; a new account
          starts the payout again by itself. If you paid the store another way, mark it paid with a
          note saying how. Every action is kept with who took it.
        </p>
      </div>

      {stuck.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : stuck.error ? (
        <p className="text-sm text-destructive">Couldn&apos;t load the payouts.</p>
      ) : rows.length ? (
        <section className="space-y-3">
          <h2 className="font-medium">Waiting ({rows.length}), longest first</h2>
          {rows.map((payout) => (
            <PayoutCard
              key={payout.id}
              payout={payout}
              onAct={(action) => setDecision({ payout, action })}
            />
          ))}
        </section>
      ) : (
        <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          No stuck payouts.
        </p>
      )}

      {decision && text ? (
        <DecisionDialog
          key={`${decision.payout.id}-${decision.action}`}
          open
          onOpenChange={(open) => {
            if (!open) setDecision(null);
          }}
          title={text.title}
          description={text.description}
          confirmLabel={text.confirmLabel}
          destructive={false}
          pending={act.isPending}
          noteRequired={decision.action === "DONE"}
          notePlaceholder={
            decision.action === "DONE"
              ? "How it was paid, e.g. the bank transfer's reference."
              : "Why it's safe to send again, e.g. what the dashboard shows."
          }
          onConfirm={(note) =>
            act.mutate(
              resolveStuckPayout(decision.payout.id, {
                action: decision.action,
                note: note || undefined,
              }),
            )
          }
        >
          {decision.action === "RETRY" && decision.payout.stuckBecause === "REFERENCE_USED" ? (
            <p className="rounded-md border border-destructive/40 p-3 text-sm text-destructive">
              A transfer with this payout&apos;s reference already exists. Only send again if
              Flutterwave&apos;s dashboard shows it failed.
            </p>
          ) : null}
        </DecisionDialog>
      ) : null}
    </div>
  );
}

function PayoutCard({
  payout,
  onAct,
}: {
  payout: StuckPayout;
  onAct: (action: PayoutAction) => void;
}) {
  const transfer = transferLabel(payout);
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{payout.orderReference}</span>
        <span className="text-muted-foreground">{payout.storeName}</span>
        <Badge variant="outline">{money(payout)}</Badge>
        <Badge variant={payout.stuckBecause === "REFERENCE_USED" ? "destructive" : "secondary"}>
          {payout.stuckBecause === "REFERENCE_USED"
            ? "Reference used: may have been paid"
            : `Failed ${payout.failures} time${payout.failures === 1 ? "" : "s"}`}
        </Badge>
      </div>

      <dl className="grid gap-1 text-sm sm:grid-cols-[12rem_1fr]">
        <Row label="Paid into">{accountLabel(payout)}</Row>
        {transfer ? <Row label="Last transfer">{transfer}</Row> : null}
        {payout.error ? <Row label="Flutterwave said">{payout.error}</Row> : null}
        <Row label="Since">{new Date(payout.since).toLocaleString()}</Row>
      </dl>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onAct("RETRY")} disabled={!payout.accountLast4}>
          Send again
        </Button>
        <Button size="sm" variant="outline" onClick={() => onAct("DONE")}>
          Mark paid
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

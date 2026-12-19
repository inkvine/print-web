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
  readKycQueue,
  reviewLegalEntity,
  reviewPayoutAccount,
  type KycAccount,
  type KycAccountReview,
  type KycEntity,
  type KycQueue,
  type LegalEntityReviewAction,
  type PayoutAccountReviewAction,
} from "@/lib/api/kyc";
import { kycKeys } from "@/lib/api/query-keys";
import { useApiMutation } from "@/lib/hooks/useApiMutation";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import {
  ENTITY_TYPE_LABELS,
  IDENTIFIER_STATUS_LABELS,
  REVIEW_REASON_LABELS,
  identifierLabel,
} from "@/lib/kyc-display";
import type { BaseResponse } from "@/lib/model";
import { DecisionDialog } from "../_components/decision-dialog";

type Decision =
  | { kind: "entity"; entity: KycEntity; action: LegalEntityReviewAction }
  | { kind: "account"; review: KycAccountReview; action: PayoutAccountReviewAction };

function merchantName(entity: KycEntity): string {
  return entity.legalName ?? "No name given";
}

function accountScope(account: KycAccount): string {
  return account.storeId ? `${account.storeName ?? "A store"} only` : "Shared by all stores";
}

/** Why a merchant is waiting for staff. */
function waitingReason(entity: KycEntity): string {
  if (entity.reviewReason) return REVIEW_REASON_LABELS[entity.reviewReason];
  const statuses = new Set(entity.identifiers.map((item) => item.status));
  if (statuses.has("INACTIVE")) return "Company inactive at CAC";
  return "Not checked by a registry";
}

function dialogText(decision: Decision) {
  if (decision.kind === "entity") {
    const name = merchantName(decision.entity);
    return decision.action === "VERIFY"
      ? {
          title: `Verify ${name}?`,
          description: `${name} becomes verified, and their numbers can't be verified for another merchant.`,
          confirmLabel: "Verify",
          destructive: false,
        }
      : {
          title: `Reject ${name}?`,
          description: `${name} is told we couldn't verify them. They can change their details to try again.`,
          confirmLabel: "Reject",
          destructive: true,
        };
  }
  const { review } = decision;
  return decision.action === "APPROVE"
    ? {
        title: `Approve ${review.accountName}?`,
        description: `Payouts for ${accountScope(review).toLowerCase()} go to this account from now on. A merchant waiting on it becomes verified.`,
        confirmLabel: "Approve",
        destructive: false,
      }
    : {
        title: `Reject ${review.accountName}?`,
        description: "This account is never paid into. The merchant is asked to add one in the registry's name.",
        confirmLabel: "Reject",
        destructive: true,
      };
}

export default function AdminKycPage() {
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState<Decision | null>(null);
  const queue = useApiQuery<BaseResponse<KycQueue>>(kycKeys.queue, readKycQueue());
  const data = queue.data?.data;

  const review = useApiMutation({
    onSuccess: () => {
      toast.success("Decision saved");
      setDecision(null);
      void queryClient.invalidateQueries({ queryKey: kycKeys.queue });
    },
    onError: (error: Error) => apiErrorToast(error, "Couldn't save the decision"),
  });

  const decide = (note: string) => {
    if (!decision) return;
    review.mutate(
      decision.kind === "entity"
        ? reviewLegalEntity(decision.entity.id, { action: decision.action, note })
        : reviewPayoutAccount(decision.review.id, { action: decision.action, note }),
    );
  };

  const text = decision ? dialogText(decision) : null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Identity checks</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Merchants and payout accounts the registries and banks couldn&apos;t settle. A
          payout account must be in the registry&apos;s name for the merchant: the CAC name
          for a business, the NIN&apos;s for an individual. Every decision needs a note and
          is kept.
        </p>
      </div>

      {queue.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : queue.error ? (
        <p className="text-sm text-destructive">Couldn&apos;t load the queue.</p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="font-medium">Merchants ({data?.legalEntities.length ?? 0})</h2>
            {data?.legalEntities.length ? (
              data.legalEntities.map((entity) => (
                <div key={entity.id} className="space-y-3 rounded-lg border p-4">
                  <MerchantSummary entity={entity} />
                  {entity.reviewReason === "NAME_MISMATCH" ? (
                    <p className="text-sm text-muted-foreground">
                      Decide on the payout account below: approving it verifies this merchant.
                    </p>
                  ) : entity.reviewReason === "DUPLICATE" ? (
                    <p className="text-sm text-muted-foreground">
                      Another verified merchant holds one of these numbers, so this one
                      can&apos;t be verified. Reject whichever of the two isn&apos;t genuine.
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => setDecision({ kind: "entity", entity, action: "VERIFY" })}
                    >
                      Verify
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDecision({ kind: "entity", entity, action: "REJECT" })}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <Empty>No merchants waiting.</Empty>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="font-medium">Payout accounts ({data?.payoutAccounts.length ?? 0})</h2>
            {data?.payoutAccounts.length ? (
              data.payoutAccounts.map((item) => (
                <div key={item.id} className="space-y-3 rounded-lg border p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{item.accountName}</span>
                    <StatusBadge status={item.status} />
                    <Badge variant="outline">{accountScope(item)}</Badge>
                  </div>
                  <dl className="grid gap-1 text-sm sm:grid-cols-[12rem_1fr]">
                    <dt className="text-muted-foreground">Bank&apos;s name</dt>
                    <dd className="font-medium">{item.accountName}</dd>
                    <dt className="text-muted-foreground">Registry name</dt>
                    <dd className="font-medium">
                      {item.legalEntity.payoutName ?? "None: no registry has answered"}
                    </dd>
                    <dt className="text-muted-foreground">Account</dt>
                    <dd>
                      Bank code {item.bankCode} · {item.accountNumber}
                    </dd>
                    <dt className="text-muted-foreground">Added</dt>
                    <dd>{new Date(item.createdAt).toLocaleString()}</dd>
                  </dl>
                  <div className="rounded-md bg-muted/30 p-3">
                    <MerchantSummary entity={item.legalEntity} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        setDecision({ kind: "account", review: item, action: "APPROVE" })
                      }
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDecision({ kind: "account", review: item, action: "REJECT" })
                      }
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <Empty>No payout accounts waiting.</Empty>
            )}
          </section>
        </>
      )}

      {decision && text ? (
        <DecisionDialog
          key={`${decision.kind}-${decision.kind === "entity" ? decision.entity.id : decision.review.id}-${decision.action}`}
          open
          onOpenChange={(open) => {
            if (!open) setDecision(null);
          }}
          title={text.title}
          description={text.description}
          confirmLabel={text.confirmLabel}
          destructive={text.destructive}
          pending={review.isPending}
          onConfirm={decide}
        />
      ) : null}
    </div>
  );
}

/** Who the merchant says they are, what the registries said, and their accounts. */
function MerchantSummary({ entity }: { entity: KycEntity }) {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{merchantName(entity)}</span>
        {entity.entityType ? (
          <Badge variant="outline">{ENTITY_TYPE_LABELS[entity.entityType]}</Badge>
        ) : null}
        <StatusBadge status={entity.status} />
        {entity.status === "PENDING" ? (
          <span className="text-muted-foreground">{waitingReason(entity)}</span>
        ) : null}
      </div>
      <p className="text-muted-foreground">
        {entity.storeNames.length ? `Stores: ${entity.storeNames.join(", ")}` : "No stores"}
      </p>
      {entity.identifiers.length ? (
        <ul className="divide-y rounded-md border bg-background">
          {entity.identifiers.map((item) => (
            <li key={item.kind} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
              <span className="font-medium">{identifierLabel(item)}</span>
              <StatusBadge status={item.status} label={IDENTIFIER_STATUS_LABELS[item.status]} />
              {item.registryName ? <span>Registered to {item.registryName}</span> : null}
              {item.reference ? (
                <span className="text-xs text-muted-foreground">Ref {item.reference}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">No numbers given.</p>
      )}
      {entity.accounts.length ? (
        <ul className="space-y-1">
          {entity.accounts.map((account) => (
            <li key={account.id} className="flex flex-wrap items-center gap-2">
              <span>{account.accountName}</span>
              <StatusBadge status={account.status} />
              <span className="text-muted-foreground">
                {accountScope(account)} · Bank code {account.bankCode} · {account.accountNumber}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">No payout accounts.</p>
      )}
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

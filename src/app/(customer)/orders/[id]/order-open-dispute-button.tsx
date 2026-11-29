"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { openOrderDispute, type DisputeReason } from "@customer/api";
import { ApiError } from "@/lib/api";
import { DISPUTE_REASONS, DISPUTE_REASON_LABELS } from "@/lib/customer-order-display";
import { cn } from "@/lib/utils";

const DETAILS_MAX = 512;

export type DisputeSelectableItem = {
  id: string;
  bookTitle: string;
  authorNames: string[];
  bookCover: string | null;
  /** What this item can be disputed for now. */
  reasons: DisputeReason[];
};

type Props = {
  orderId: string;
  items: DisputeSelectableItem[];
};

export function OrderOpenDisputeButton({ orderId, items }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<DisputeReason | null>(null);
  const [details, setDetails] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  // A shipped order that's late can only be reported missing; delivered ones can be
  // disputed for anything, so the reasons offered are those some item allows.
  const reasons = DISPUTE_REASONS.filter((option) =>
    items.some((item) => item.reasons.includes(option)),
  );
  if (reasons.length === 0) {
    return null;
  }

  const eligible = reason ? items.filter((item) => item.reasons.includes(reason)) : [];
  const trimmed = details.trim();
  const canSubmit =
    reason !== null &&
    selectedIds.length >= 1 &&
    trimmed.length <= DETAILS_MAX &&
    (reason !== "OTHER" || trimmed.length >= 1);

  function chooseReason(next: DisputeReason) {
    setReason(next);
    setSelectedIds(
      items.filter((item) => item.reasons.includes(next)).map((item) => item.id),
    );
  }

  function setItemSelected(itemId: string, selected: boolean) {
    setSelectedIds((current) => {
      if (selected) {
        return current.includes(itemId) ? current : [...current, itemId];
      }
      return current.filter((id) => id !== itemId);
    });
  }

  function resetForm() {
    setReason(null);
    setDetails("");
    setSelectedIds([]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit || pending || reason === null) return;

    setPending(true);
    try {
      await openOrderDispute(orderId, {
        reason,
        details: trimmed || undefined,
        itemIds: selectedIds,
      });
      toast.success("Dispute opened");
      setOpen(false);
      resetForm();
      router.refresh();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Could not open dispute. Try again.";
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        Report a problem
      </Button>

      <Modal
        open={open}
        onOpenChange={(next) => {
          if (pending) return;
          setOpen(next);
          if (!next) resetForm();
        }}
        title="Report a problem"
        description="We hold the seller's payment while we look into it."
        onSubmit={handleSubmit}
        confirmLabel={pending ? "Submitting…" : "Submit"}
        confirmDisabled={!canSubmit}
        confirmPending={pending}
      >
        <fieldset className="space-y-2" disabled={pending}>
          <legend className="text-sm font-medium">What went wrong?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {reasons.map((option) => (
              <label
                key={option}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm",
                  reason === option
                    ? "border-primary bg-muted/50"
                    : "border-border/70 hover:border-primary/40",
                )}
              >
                <input
                  type="radio"
                  name="dispute-reason"
                  value={option}
                  checked={reason === option}
                  onChange={() => chooseReason(option)}
                />
                {DISPUTE_REASON_LABELS[option]}
              </label>
            ))}
          </div>
        </fieldset>

        {reason ? (
          <fieldset className="space-y-3" disabled={pending}>
            <legend className="text-sm font-medium">Which books?</legend>
            <ul className="space-y-2">
              {eligible.map((item) => {
                const checkboxId = `dispute-item-${item.id}`;
                const checked = selectedIds.includes(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-md border border-border/70 px-3 py-2"
                  >
                    <Checkbox
                      id={checkboxId}
                      checked={checked}
                      onCheckedChange={(value) => setItemSelected(item.id, value === true)}
                      className="mt-0.5"
                    />
                    <label
                      htmlFor={checkboxId}
                      className="flex min-w-0 cursor-pointer flex-row gap-2"
                    >
                      {item.bookCover ? (
                        <img src={item.bookCover} alt={item.bookTitle} width={30} height={30} />
                      ) : null}
                      <div className="flex flex-col gap-1">
                        <span className="block text-sm font-medium leading-snug">
                          {item.bookTitle}
                        </span>
                        {item.authorNames.length > 0 ? (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            by <span className="font-semibold">{item.authorNames.join(", ")}</span>
                          </span>
                        ) : null}
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ) : null}

        {reason ? (
          <div className="space-y-2">
            <Label htmlFor="dispute-details">
              {reason === "OTHER" ? "Tell us what happened" : "Anything else? (optional)"}
            </Label>
            <Textarea
              id="dispute-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={DETAILS_MAX}
              rows={3}
              required={reason === "OTHER"}
              disabled={pending}
            />
            <p className="text-xs text-muted-foreground">
              {trimmed.length}/{DETAILS_MAX}
            </p>
          </div>
        ) : null}
      </Modal>
    </>
  );
}

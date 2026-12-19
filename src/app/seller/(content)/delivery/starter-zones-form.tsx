"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiErrorToast, apiFetch } from "@/lib/api";
import { createDeliveryZone, type DeliveryZonePayload } from "@/lib/api/delivery-zone";
import { deliveryZoneKeys, storeReadinessKeys } from "@/lib/api/query-keys";

type Tier = {
  key: string;
  label: string;
  hint: string;
  required: boolean;
  zone: (fee: number) => DeliveryZonePayload;
};

function zone(name: string, fee: number, area: DeliveryZonePayload["areas"][number]) {
  return {
    name,
    feeAmount: fee,
    minDays: null,
    maxDays: null,
    areas: [area],
  };
}

/**
 * Three zones from the store's own LGA in one step: that LGA, the rest of its
 * state, and the rest of Nigeria. Leaving a fee blank skips that zone.
 */
export function StarterZonesForm({
  state,
  lga,
  onDone,
}: {
  state: string;
  lga: string;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const tiers: Tier[] = [
    {
      key: "lga",
      label: lga,
      hint: "Your own LGA",
      required: true,
      zone: (fee) => zone(lga, fee, { state, lga }),
    },
    {
      key: "state",
      label: `Rest of ${state}`,
      hint: `Every other LGA in ${state}`,
      required: false,
      zone: (fee) => zone(`Rest of ${state}`, fee, { state, lga: null }),
    },
    {
      key: "nigeria",
      label: "Rest of Nigeria",
      hint: "Every other state",
      required: false,
      zone: (fee) => zone("Rest of Nigeria", fee, { state: null, lga: null }),
    },
  ];
  const [fees, setFees] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async (zones: DeliveryZonePayload[]) => {
      // One at a time, so a failure leaves the earlier zones in place to edit.
      for (const payload of zones) {
        const request = createDeliveryZone(payload);
        await apiFetch(request.endpoint, { method: request.method, body: request.body });
      }
    },
    onSuccess: () => {
      toast.success("Delivery zones added");
      onDone();
    },
    onError: (error: Error) => apiErrorToast(error, "Could not add every zone"),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: deliveryZoneKeys.all });
      void queryClient.invalidateQueries({ queryKey: storeReadinessKeys.current });
    },
  });

  const filled = tiers.filter((tier) => (fees[tier.key] ?? "").trim() !== "");
  const canSave = tiers.every((tier) => !tier.required || filled.includes(tier));

  return (
    <>
      <DialogHeader>
        <DialogTitle>Set delivery fees</DialogTitle>
        <DialogDescription>
          Start with three zones around your primary location. Leave a fee blank if you
          don&apos;t deliver there; you can change any of it later.
        </DialogDescription>
      </DialogHeader>
      <form
        className="mt-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSave) return;
          mutation.mutate(filled.map((tier) => tier.zone(Number(fees[tier.key]))));
        }}
      >
        {tiers.map((tier, index) => (
          <div key={tier.key} className="grid gap-2 sm:grid-cols-[1fr_10rem] sm:items-center">
            <div>
              <Label htmlFor={`starter-${tier.key}`}>{tier.label}</Label>
              <p className="text-sm text-muted-foreground">
                {tier.hint}
                {tier.required ? "" : " (optional)"}
              </p>
            </div>
            <Input
              id={`starter-${tier.key}`}
              autoFocus={index === 0}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="₦"
              value={fees[tier.key] ?? ""}
              onChange={(event) =>
                setFees((current) => ({ ...current, [tier.key]: event.target.value }))
              }
            />
          </div>
        ))}

        <DialogFooter className="pt-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" disabled={!canSave || mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Save fees"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

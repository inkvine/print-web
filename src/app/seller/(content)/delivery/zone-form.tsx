"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FormSection } from "@/components/form/form-section";
import { FormShell } from "@/components/form/form-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiErrorToast, apiFetch } from "@/lib/api";
import {
  MAX_DELIVERY_DAYS,
  createDeliveryZone,
  describeDeliveryWindow,
  readDeliveryZones,
  updateDeliveryZone,
  type DeliveryZone,
  type DeliveryZonePayload,
} from "@/lib/api/delivery-zone";
import { deliveryZoneKeys, storeReadinessKeys } from "@/lib/api/query-keys";
import { formatPrice } from "@/lib/format-price";
import type { BaseResponse } from "@/lib/model";
import {
  areasFromPlaces,
  describeCoverage,
  placesFromAreas,
  placesProblems,
  placesTakenByOtherZones,
  type ZonePlaces,
} from "./zone-places";
import { ZonePlacesEditor } from "./zone-places-editor";

const FORM_ID = "delivery-zone-form";

function optionalNumber(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

/** Add or edit a zone, on its own page with a summary of what will be saved. */
export function ZoneForm({
  editing,
  ownState,
}: {
  editing: DeliveryZone | null;
  /** The store's primary location's state. */
  ownState?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState(editing?.name ?? "");
  const [fee, setFee] = useState(editing ? String(Number(editing.feeAmount)) : "");
  const [minDays, setMinDays] = useState(editing?.minDays?.toString() ?? "");
  const [maxDays, setMaxDays] = useState(editing?.maxDays?.toString() ?? "");
  const [places, setPlaces] = useState<ZonePlaces>(() => placesFromAreas(editing?.areas ?? []));
  // Already loaded on the Delivery page; marks places another zone has before Save would refuse them.
  const zones = useQuery({
    queryKey: deliveryZoneKeys.all,
    queryFn: () => apiFetch<BaseResponse<DeliveryZone[]>>(readDeliveryZones()),
  });
  const takenBy = useMemo(
    () => placesTakenByOtherZones(zones.data?.data ?? [], editing?.id ?? null),
    [zones.data, editing?.id],
  );
  const backToZones = () => router.push("/delivery");

  const mutation = useMutation({
    mutationFn: async (payload: DeliveryZonePayload) => {
      const request = editing
        ? updateDeliveryZone(editing.id, payload)
        : createDeliveryZone(payload);
      return apiFetch(request.endpoint, { method: request.method, body: request.body });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryZoneKeys.all });
      queryClient.invalidateQueries({ queryKey: storeReadinessKeys.current });
      toast.success(editing ? "Zone updated" : "Zone added");
      backToZones();
    },
    onError: (error: Error) => apiErrorToast(error, "Could not save the zone"),
  });

  const feeAmount = optionalNumber(fee);
  const deliveryWindow = describeDeliveryWindow(optionalNumber(minDays), optionalNumber(maxDays));
  const areas = areasFromPlaces(places);
  const tooLong = [minDays, maxDays].some(
    (days) => (optionalNumber(days) ?? 0) > MAX_DELIVERY_DAYS,
  );
  const problems = [
    ...placesProblems(places),
    ...(tooLong ? [`Delivery time can be at most ${MAX_DELIVERY_DAYS} days`] : []),
  ];
  const canSave =
    name.trim() !== "" && feeAmount !== null && areas.length > 0 && problems.length === 0;

  return (
    <form
      id={FORM_ID}
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSave) return;
        mutation.mutate({
          name: name.trim(),
          feeAmount: feeAmount,
          minDays: optionalNumber(minDays),
          maxDays: optionalNumber(maxDays),
          areas,
        });
      }}
    >
      <FormShell
        summaryRows={[
          { label: "Zone", value: name.trim() || "—" },
          {
            label: "Delivery fee per order",
            value: feeAmount !== null ? formatPrice(feeAmount) : "—",
          },
          { label: "Delivery time", value: deliveryWindow ?? "Not given" },
          { label: "Covers", value: describeCoverage(places) },
          ...(problems.length > 0
            ? [{ label: "Before saving", value: problems.join(". ") }]
            : []),
        ]}
        actions={
          <>
            <Button
              type="submit"
              form={FORM_ID}
              disabled={!canSave || mutation.isPending}
              className="w-full"
            >
              {mutation.isPending ? "Saving…" : editing ? "Save changes" : "Add zone"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={mutation.isPending}
              onClick={backToZones}
              className="w-full"
            >
              Cancel
            </Button>
          </>
        }
      >
        <FormSection
          title="Fee"
          description="What customers in this zone pay you to deliver an order."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="zone-name">Zone name</Label>
              <Input
                id="zone-name"
                autoFocus
                maxLength={64}
                placeholder="e.g. Lagos Mainland"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="space-y-2 sm:max-w-xs">
              <Label htmlFor="zone-fee">Delivery fee per order (₦)</Label>
              <Input
                id="zone-fee"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder="e.g. 1500"
                value={fee}
                onChange={(event) => setFee(event.target.value)}
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Delivery time in days (optional)</legend>
              <p className="text-sm text-muted-foreground">
                At most {MAX_DELIVERY_DAYS} days. An order you haven&apos;t sent within{" "}
                {MAX_DELIVERY_DAYS} days of payment is cancelled and the customer refunded.
              </p>
              <div className="flex items-center gap-2">
                <Input
                  aria-label="Earliest, in days"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_DELIVERY_DAYS}
                  className="w-24"
                  placeholder="1"
                  value={minDays}
                  onChange={(event) => setMinDays(event.target.value)}
                />
                <span className="text-sm text-muted-foreground">to</span>
                <Input
                  aria-label="Latest, in days"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_DELIVERY_DAYS}
                  className="w-24"
                  placeholder="3"
                  value={maxDays}
                  onChange={(event) => setMaxDays(event.target.value)}
                />
              </div>
            </fieldset>
          </div>
        </FormSection>

        <FormSection
          title="Places"
          description="Where this fee applies. An LGA in one zone beats its whole state in another."
        >
          <ZonePlacesEditor
            value={places}
            onChange={setPlaces}
            ownState={ownState}
            takenBy={takenBy}
          />
        </FormSection>
      </FormShell>
    </form>
  );
}

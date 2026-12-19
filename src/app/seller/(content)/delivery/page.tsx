"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useConfirm } from "@/components/confirm-dialog-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorToast, apiFetch } from "@/lib/api";
import type { StoreAddress } from "@/lib/api/address";
import {
  deleteDeliveryZone,
  describeArea,
  describeDeliveryWindow,
  readDeliveryZones,
  type DeliveryZone,
} from "@/lib/api/delivery-zone";
import { deliveryZoneKeys, storeReadinessKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import { formatPrice } from "@/lib/format-price";
import type { BaseResponse } from "@/lib/model";
import { StarterZonesForm } from "./starter-zones-form";
import { MAX_ZONES_PER_STORE } from "./zone-places";
import { usePrimaryLocation } from "./use-primary-location";

const AREAS_SHOWN = 8;

function ZoneCard({
  zone,
  canManage,
  onDelete,
}: {
  zone: DeliveryZone;
  canManage: boolean;
  onDelete: () => void;
}) {
  const deliveryWindow = describeDeliveryWindow(zone.minDays, zone.maxDays);
  const hidden = zone.areas.length - AREAS_SHOWN;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{zone.name}</CardTitle>
        <CardDescription>
          {formatPrice(Number(zone.feeAmount))}
          {deliveryWindow ? ` · ${deliveryWindow}` : ""}
        </CardDescription>
        {canManage ? (
          <CardAction className="flex gap-1">
            <Button variant="ghost" size="icon" className="size-7" asChild>
              <Link href={`/delivery/${zone.id}`}>
                <Pencil />
                <span className="sr-only">Edit {zone.name}</span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-destructive"
              onClick={onDelete}
            >
              <Trash2 />
              <span className="sr-only">Delete {zone.name}</span>
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="flex flex-wrap gap-1.5">
          {zone.areas.slice(0, AREAS_SHOWN).map((area) => (
            <li key={`${area.state ?? ""}|${area.lga ?? ""}`}>
              <Badge variant="outline">{describeArea(area)}</Badge>
            </li>
          ))}
          {hidden > 0 ? (
            <li>
              <Badge variant="outline">+{hidden} more</Badge>
            </li>
          ) : null}
        </ul>
      </CardContent>
    </Card>
  );
}

function NoZones({
  canManage,
  primary,
  onStart,
}: {
  canManage: boolean;
  primary: StoreAddress | null;
  onStart: () => void;
}) {
  return (
    <Card className="border-amber-300 dark:border-amber-800">
      <CardHeader>
        <CardTitle>You don&apos;t deliver yet</CardTitle>
        <CardDescription>
          Customers can&apos;t order delivery from your store until you set delivery fees.
          {canManage ? "" : " Only the store owner can set them."}
        </CardDescription>
      </CardHeader>
      {canManage ? (
        <CardContent className="flex flex-wrap items-center gap-3">
          {primary?.lga ? (
            <Button onClick={onStart}>Set fees from {primary.lga}</Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Add the LGA to your primary location on the{" "}
              <Link href="/account" className="underline underline-offset-4">
                Account
              </Link>{" "}
              page to set fees from it in one step.
            </p>
          )}
          <Button variant="outline" asChild>
            <Link href="/delivery/create">Add a zone yourself</Link>
          </Button>
        </CardContent>
      ) : null}
    </Card>
  );
}

export default function DeliveryPage() {
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const canRead = usePrivilege("READ_STORE");
  const canManage = usePrivilege("UPDATE_STORE");
  // Only the three-fee starter opens in a dialog; zones get their own page (/delivery/create).
  const [startingOut, setStartingOut] = useState(false);

  const zonesQuery = useQuery({
    queryKey: deliveryZoneKeys.all,
    queryFn: () => apiFetch<BaseResponse<DeliveryZone[]>>(readDeliveryZones()),
    enabled: canRead,
  });
  const primary = usePrimaryLocation();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const request = deleteDeliveryZone(id);
      return apiFetch(request.endpoint, { method: request.method });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryZoneKeys.all });
      queryClient.invalidateQueries({ queryKey: storeReadinessKeys.current });
      toast.success("Zone deleted");
    },
    onError: (error: Error) => apiErrorToast(error, "Could not delete the zone"),
  });

  if (!canRead) {
    return (
      <p className="text-sm text-muted-foreground">
        You don&apos;t have permission to view delivery settings.
      </p>
    );
  }

  const zones = zonesQuery.data?.data ?? [];

  const handleDelete = async (zone: DeliveryZone) => {
    const confirmed = await confirm({
      title: `Delete ${zone.name}?`,
      description:
        zones.length === 1
          ? "This is your only zone. Customers won't be able to order delivery from you."
          : "Customers in its places won't be able to order delivery unless another zone covers them.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (confirmed) deleteMutation.mutate(zone.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-muted-foreground">
            What you charge to deliver, by LGA or state. Customers can order delivery only to
            places your zones cover; where zones overlap, an LGA beats its state.
          </p>
        </div>
        {canManage && zones.length >= MAX_ZONES_PER_STORE ? (
          <p className="text-sm text-muted-foreground">
            {MAX_ZONES_PER_STORE} zones is the limit. Merge zones to add another.
          </p>
        ) : canManage && zones.length > 0 ? (
          <Button asChild>
            <Link href="/delivery/create">Add zone</Link>
          </Button>
        ) : null}
      </div>

      {zonesQuery.error ? (
        <p className="text-destructive">Could not load your delivery zones. Try again.</p>
      ) : zonesQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : zones.length === 0 ? (
        <NoZones
          canManage={canManage}
          primary={primary}
          onStart={() => setStartingOut(true)}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {zones.map((zone) => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              canManage={canManage}
              onDelete={() => handleDelete(zone)}
            />
          ))}
        </div>
      )}

      {canManage && primary?.lga ? (
        <Dialog open={startingOut} onOpenChange={setStartingOut}>
          <DialogContent>
            <StarterZonesForm
              state={primary.state}
              lga={primary.lga}
              onDone={() => setStartingOut(false)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

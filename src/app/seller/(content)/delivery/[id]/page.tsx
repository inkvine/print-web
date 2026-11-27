"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { readDeliveryZones, type DeliveryZone } from "@/lib/api/delivery-zone";
import { deliveryZoneKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import type { BaseResponse } from "@/lib/model";
import { usePrimaryLocation } from "../use-primary-location";
import { ZoneForm } from "../zone-form";

export default function EditDeliveryZonePage() {
  const { id } = useParams<{ id: string }>();
  const canManage = usePrivilege("UPDATE_SELLER");
  const primary = usePrimaryLocation();
  // A store has a handful of zones, so the list doubles as the lookup and shares its cache.
  const zones = useQuery({
    queryKey: deliveryZoneKeys.all,
    queryFn: () => apiFetch<BaseResponse<DeliveryZone[]>>(readDeliveryZones()),
    enabled: canManage,
  });
  const zone = zones.data?.data.find((candidate) => candidate.id === id);

  if (!canManage) {
    return (
      <p className="text-sm text-muted-foreground">
        Only the store owner can change delivery fees.
      </p>
    );
  }
  if (zones.isLoading) {
    return <p className="text-sm text-muted-foreground">Loading zone…</p>;
  }
  if (!zone) {
    return <p className="text-sm text-muted-foreground">Zone not found.</p>;
  }
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <p className="text-muted-foreground">
        Changes apply to new orders; orders already placed keep the fee they were quoted.
      </p>
      <ZoneForm key={zone.id} editing={zone} ownState={primary?.state} />
    </div>
  );
}

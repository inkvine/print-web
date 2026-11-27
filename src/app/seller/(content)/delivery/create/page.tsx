"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { readDeliveryZones, type DeliveryZone } from "@/lib/api/delivery-zone";
import { deliveryZoneKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import type { BaseResponse } from "@/lib/model";
import { usePrimaryLocation } from "../use-primary-location";
import { ZoneForm } from "../zone-form";
import { MAX_ZONES_PER_SELLER } from "../zone-places";

export default function CreateDeliveryZonePage() {
  const canManage = usePrivilege("UPDATE_SELLER");
  const primary = usePrimaryLocation();
  const zones = useQuery({
    queryKey: deliveryZoneKeys.all,
    queryFn: () => apiFetch<BaseResponse<DeliveryZone[]>>(readDeliveryZones()),
    enabled: canManage,
  });

  if (!canManage) {
    return (
      <p className="text-sm text-muted-foreground">
        Only the store owner can set delivery fees.
      </p>
    );
  }
  if ((zones.data?.data.length ?? 0) >= MAX_ZONES_PER_SELLER) {
    return (
      <p className="text-sm text-muted-foreground">
        You have {MAX_ZONES_PER_SELLER} zones, which is the limit. Merge zones to add another.
      </p>
    );
  }
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <p className="text-muted-foreground">
        One delivery fee for a group of places. Customers there see it at checkout.
      </p>
      <ZoneForm editing={null} ownState={primary?.state} />
    </div>
  );
}

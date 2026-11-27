"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { readDeliveryZones, type DeliveryZone } from "@/lib/api/delivery-zone";
import { deliveryZoneKeys } from "@/lib/api/query-keys";
import { usePrivilege } from "@/lib/auth/context";
import type { BaseResponse } from "@/lib/model";

/**
 * Shown on every seller page while the store has no delivery zones, since until
 * then customers can't order delivery from it. Easy to miss otherwise: nothing
 * fails on the seller's side, orders just don't come.
 */
export function DeliverySetupBanner() {
  const pathname = usePathname();
  const canRead = usePrivilege("READ_SELLER");
  const canManage = usePrivilege("UPDATE_SELLER");
  const onDeliveryPage = pathname === "/delivery" || pathname.startsWith("/delivery/");
  const zones = useQuery({
    queryKey: deliveryZoneKeys.all,
    queryFn: () => apiFetch<BaseResponse<DeliveryZone[]>>(readDeliveryZones()),
    enabled: canRead,
  });

  if (onDeliveryPage || !zones.data || zones.data.data.length > 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
      <p>
        <span className="font-medium">Customers can&apos;t order delivery from you yet.</span>{" "}
        {canManage
          ? "Set your delivery fees to start taking delivery orders."
          : "The store owner needs to set delivery fees first."}
      </p>
      {canManage ? (
        <Link href="/delivery" className="font-medium underline underline-offset-4">
          Set delivery fees
        </Link>
      ) : null}
    </div>
  );
}

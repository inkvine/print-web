"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { readSellerAddresses, type SellerAddress } from "@/lib/api/address";
import { usePrivilege } from "@/lib/auth/context";
import type { PaginatedResponse } from "@/lib/model";

/** The store's primary location, which delivery zones start from. Shares the Account page's cache. */
export function usePrimaryLocation(): SellerAddress | null {
  const canRead = usePrivilege("READ_SELLER");
  const locations = useQuery({
    queryKey: [readSellerAddresses({ page: 1, size: 10 })],
    queryFn: () =>
      apiFetch<PaginatedResponse<SellerAddress>>(readSellerAddresses({ page: 1, size: 10 })),
    enabled: canRead,
  });
  return locations.data?.data?.find((location) => location.is_primary) ?? null;
}

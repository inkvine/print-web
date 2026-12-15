"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { readStoreAddresses, type StoreAddress } from "@/lib/api/address";
import { usePrivilege } from "@/lib/auth/context";
import type { PaginatedResponse } from "@/lib/model";

/** The store's primary location, which delivery zones start from. Shares the Account page's cache. */
export function usePrimaryLocation(): StoreAddress | null {
  const canRead = usePrivilege("READ_STORE");
  const locations = useQuery({
    queryKey: [readStoreAddresses({ page: 1, size: 10 })],
    queryFn: () =>
      apiFetch<PaginatedResponse<StoreAddress>>(readStoreAddresses({ page: 1, size: 10 })),
    enabled: canRead,
  });
  return locations.data?.data?.find((location) => location.isPrimary) ?? null;
}

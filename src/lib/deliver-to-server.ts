import "server-only";

import { cookies } from "next/headers";
import { readUserAddresses, type UserAddress } from "@/lib/api/address";
import { serverApiFetch } from "@/lib/api/server";
import { getAuthTokenFromRequest } from "@/lib/auth/server-cookie";
import { DELIVER_TO_COOKIE, deliverToPlace, parseDeliverTo, type DeliverTo } from "@/lib/deliver-to";
import type { PaginatedResponse } from "@/lib/model";

/**
 * Where to quote delivery to: the place the customer chose, else (signed in) their default
 * address, or their first one with an LGA. Addresses saved before LGAs were collected
 * can't be quoted. Null when there's nothing to go on; the page then asks.
 */
export async function resolveDeliverTo(): Promise<DeliverTo | null> {
  const jar = await cookies();
  const chosen = parseDeliverTo(jar.get(DELIVER_TO_COOKIE)?.value);
  if (chosen) return chosen;

  if (!(await getAuthTokenFromRequest())) return null;
  try {
    const response = await serverApiFetch<PaginatedResponse<UserAddress> | null>(
      readUserAddresses(),
      { silentStatuses: [401, 403] },
    );
    const addresses = response?.data ?? [];
    const quotable = (address: UserAddress) => deliverToPlace(address.state, address.lga);
    const preferred = addresses.find((address) => address.isDefault && quotable(address));
    const fallback = addresses.find((address) => quotable(address));
    const address = preferred ?? fallback;
    return address ? quotable(address) : null;
  } catch {
    return null;
  }
}

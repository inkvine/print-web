/**
 * Where the customer wants books delivered, for delivery fees and times on book pages.
 * Kept in a cookie the server reads (src/lib/deliver-to-server.ts), so the page is
 * rendered with the fees already in it. It's written only when the customer picks a
 * place; it isn't sensitive, so the browser writes it.
 */

import { isNigerianState, type NigerianState } from "@/lib/address/nigeria";
import { NIGERIAN_LGAS } from "@/lib/address/nigerian-lgas";

export type DeliverTo = { state: NigerianState; lga: string };

export const DELIVER_TO_COOKIE = "deliver_to";

const MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

/** A real state and one of its LGAs, or null. */
export function deliverToPlace(
  state: string | null | undefined,
  lga: string | null | undefined,
): DeliverTo | null {
  if (!state || !lga || !isNigerianState(state)) return null;
  return NIGERIAN_LGAS[state].includes(lga) ? { state, lga } : null;
}

export function parseDeliverTo(value: string | null | undefined): DeliverTo | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as { state?: unknown; lga?: unknown };
    return deliverToPlace(
      typeof parsed.state === "string" ? parsed.state : null,
      typeof parsed.lga === "string" ? parsed.lga : null,
    );
  } catch {
    return null;
  }
}

/** Browser only. */
export function writeDeliverToCookie(place: DeliverTo): void {
  const value = encodeURIComponent(JSON.stringify(place));
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${DELIVER_TO_COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

/** "Ikeja, Lagos". */
export function describeDeliverTo(place: { state: string; lga: string }): string {
  return `${place.lga}, ${place.state}`;
}

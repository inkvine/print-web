import { generateUrl } from ".";

/** A place a zone covers: an LGA, a whole state (no LGA), or the rest of Nigeria (neither). */
export type DeliveryZoneArea = {
  state: string | null;
  lga: string | null;
};

/** The longest delivery time a zone can promise: an order not sent within 7 days of payment
 *  is cancelled. The API refuses more. */
export const MAX_DELIVERY_DAYS = 7;

export type DeliveryZone = {
  id: string;
  name: string;
  /** A flat fee per order. */
  feeAmount: number;
  minDays: number | null;
  maxDays: number | null;
  areas: DeliveryZoneArea[];
};

export type DeliveryZonePayload = {
  name: string;
  feeAmount: number;
  minDays: number | null;
  maxDays: number | null;
  areas: DeliveryZoneArea[];
};

export function readDeliveryZones() {
  return generateUrl("/delivery-zones");
}

export function createDeliveryZone(payload: DeliveryZonePayload) {
  return { endpoint: "/delivery-zones", method: "POST" as const, body: payload };
}

export function updateDeliveryZone(id: string, payload: DeliveryZonePayload) {
  return { endpoint: `/delivery-zones/${id}`, method: "PATCH" as const, body: payload };
}

export function deleteDeliveryZone(id: string) {
  return { endpoint: `/delivery-zones/${id}`, method: "DELETE" as const };
}

export function describeArea(area: DeliveryZoneArea): string {
  if (!area.state) return "Rest of Nigeria";
  if (!area.lga) return `All of ${area.state}`;
  return `${area.lga}, ${area.state}`;
}

export function sameArea(a: DeliveryZoneArea, b: DeliveryZoneArea): boolean {
  return (a.state ?? null) === (b.state ?? null) && (a.lga ?? null) === (b.lga ?? null);
}

/** "1–3 days", "Next day", or null when the store gave no window. */
export function describeDeliveryWindow(
  minDays: number | null | undefined,
  maxDays: number | null | undefined,
): string | null {
  const low = minDays ?? maxDays;
  const high = maxDays ?? minDays;
  if (low == null || high == null) return null;
  if (high === 0) return "Same day";
  if (low === high) return high === 1 ? "1 day" : `${high} days`;
  return `${low}–${high} days`;
}

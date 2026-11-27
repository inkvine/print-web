import { isNigerianState, type NigerianState } from "@/lib/address/nigeria";
import { NIGERIAN_LGAS } from "@/lib/address/nigerian-lgas";
import type { DeliveryZone, DeliveryZoneArea } from "@/lib/api/delivery-zone";

// The API's limits (app/delivery_zone/model.py): sellers price by a handful of
// areas, so LGAs are for carving up a metro area and anything bigger is whole states.
export const MAX_LGAS_PER_ZONE = 30;
export const MAX_ZONES_PER_SELLER = 12;

/**
 * One state in a zone: all of it, or only some of its LGAs. LGAs are kept while
 * the row is set to "all", so switching back restores them.
 */
export type StateRow = {
  state: NigerianState;
  coverage: "all" | "some";
  lgas: string[];
};

/** What the Places section edits; saved as a zone's areas. */
export type ZonePlaces = {
  /** The fallback zone: every place the seller's other zones don't list. */
  everywhereElse: boolean;
  /** Kept while `everywhereElse` is on, so switching back restores them. */
  rows: StateRow[];
};

export function placesFromAreas(areas: DeliveryZoneArea[]): ZonePlaces {
  if (areas.some((area) => !area.state)) return { everywhereElse: true, rows: [] };
  const rows: StateRow[] = [];
  for (const area of areas) {
    if (!area.state || !isNigerianState(area.state)) continue;
    let row = rows.find((candidate) => candidate.state === area.state);
    if (!row) {
      row = { state: area.state, coverage: "some", lgas: [] };
      rows.push(row);
    }
    if (area.lga) row.lgas.push(area.lga);
    else row.coverage = "all";
  }
  return { everywhereElse: false, rows };
}

export function areasFromPlaces(places: ZonePlaces): DeliveryZoneArea[] {
  if (places.everywhereElse) return [{ state: null, lga: null }];
  return places.rows.flatMap((row): DeliveryZoneArea[] =>
    row.coverage === "all"
      ? [{ state: row.state, lga: null }]
      : row.lgas.map((lga) => ({ state: row.state, lga })),
  );
}

function partialRows(places: ZonePlaces): StateRow[] {
  return places.everywhereElse ? [] : places.rows.filter((row) => row.coverage === "some");
}

/** LGAs the zone lists, across its states; capped at MAX_LGAS_PER_ZONE. */
export function lgaCount(places: ZonePlaces): number {
  return partialRows(places).reduce((sum, row) => sum + row.lgas.length, 0);
}

/** A row listing every LGA of its state, which should be "All of" the state instead. */
export function listsEveryLga(row: StateRow): boolean {
  return row.coverage === "some" && row.lgas.length === NIGERIAN_LGAS[row.state].length;
}

/** What must change before the zone can be saved, phrased for the summary. */
export function placesProblems(places: ZonePlaces): string[] {
  const rows = partialRows(places);
  const empty = rows.filter((row) => row.lgas.length === 0).map((row) => row.state);
  const every = rows.filter(listsEveryLga).map((row) => row.state);
  const count = lgaCount(places);
  return [
    ...(empty.length > 0 ? [`Pick LGAs in ${empty.join(", ")}`] : []),
    ...(every.length > 0 ? [`Choose All of ${every.join(", ")}`] : []),
    ...(count > MAX_LGAS_PER_ZONE
      ? [`Remove ${count - MAX_LGAS_PER_ZONE} LGAs (${MAX_LGAS_PER_ZONE} at most)`]
      : []),
  ];
}

export function placeKey(state: string | null, lga: string | null): string {
  return `${state ?? ""}|${lga ?? ""}`;
}

/** Which of the seller's other zones already lists each place, by zone name. */
export function placesTakenByOtherZones(
  zones: DeliveryZone[],
  editingId: string | null,
): Map<string, string> {
  const taken = new Map<string, string>();
  for (const zone of zones) {
    if (zone.id === editingId) continue;
    for (const area of zone.areas) taken.set(placeKey(area.state, area.lga), zone.name);
  }
  return taken;
}

/** "All of Ogun · 3 LGAs in Lagos", short enough for the summary. */
export function describeCoverage(places: ZonePlaces): string {
  if (places.everywhereElse) return "Everywhere your other zones don't list";
  const whole = places.rows.filter((row) => row.coverage === "all");
  const partial = places.rows.filter((row) => row.coverage === "some" && row.lgas.length > 0);
  const lgaCount = (count: number) => `${count} ${count === 1 ? "LGA" : "LGAs"}`;
  const parts = [
    ...(whole.length > 2
      ? [`All of ${whole.length} states`]
      : whole.map((row) => `All of ${row.state}`)),
    ...(partial.length > 2
      ? [`${lgaCount(partial.reduce((sum, row) => sum + row.lgas.length, 0))} in ${partial.length} states`]
      : partial.map((row) => `${lgaCount(row.lgas.length)} in ${row.state}`)),
  ];
  return parts.length > 0 ? parts.join(" · ") : "Nothing yet";
}

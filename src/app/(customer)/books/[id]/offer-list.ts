/**
 * The book page's copies: joined, filtered, sorted and summed here, in pure functions,
 * so the buy box, the shortcuts and the list always agree.
 */

import type {
  OfferCopy,
  OfferPublication,
  OfferStore,
  WorkOffers,
} from "@customer/api";
import { formatProductForm } from "@/lib/api/publication";
import {
  conditionGroup,
  conditionRank,
  type ConditionGroup,
} from "@/lib/condition";
import { languageName } from "@/lib/language";
import { toKobo } from "@/lib/format-price";

/** The book its copies are of, as the page shows it: for each copy's card and the cart. */
export type CopyWork = {
  id: string;
  title: string;
  cover: string | null;
  /** Its authors, as the page's byline gives them. */
  author: string | null;
  language?: string | null;
};

export type Copy = {
  offer: OfferCopy;
  store: OfferStore;
  publication: OfferPublication;
  group: ConditionGroup;
  priceKobo: number;
  /** With a place chosen: whether the store delivers there. Null with no place. */
  reachable: boolean | null;
  /** The delivery fee to the chosen place; null with no place, or if it isn't reachable. */
  deliveryKobo: number | null;
};

export function buildCopies(data: WorkOffers): Copy[] {
  const stores = new Map(data.stores.map((store) => [store.id, store]));
  const publications = new Map(data.publications.map((edition) => [edition.id, edition]));
  const hasPlace = data.deliverTo != null;
  return data.offers.flatMap((offer) => {
    const store = stores.get(offer.storeId);
    const publication = publications.get(offer.publicationId);
    if (!store || !publication) return [];
    const delivery = hasPlace ? store.delivery ?? null : null;
    return [
      {
        offer,
        store,
        publication,
        group: conditionGroup(offer.condition),
        priceKobo: toKobo(offer.price),
        reachable: hasPlace ? delivery != null : null,
        deliveryKobo: delivery ? toKobo(delivery.feeAmount) : null,
      },
    ];
  });
}

// Filters, kept in the URL.

export type Sort = "price" | "total" | "fastest";
export type ConditionFilter = "ALL" | ConditionGroup;

export type Filters = {
  condition: ConditionFilter;
  format: string | null;
  signed: boolean;
  store: string | null;
  sort: Sort | null;
};

export const NO_FILTERS: Filters = {
  condition: "ALL",
  format: null,
  signed: false,
  store: null,
  sort: null,
};

export function readFilters(params: URLSearchParams): Filters {
  const condition = params.get("condition")?.toUpperCase();
  const sort = params.get("sort");
  return {
    condition: condition === "NEW" || condition === "USED" ? condition : "ALL",
    format: params.get("format") || null,
    signed: params.get("signed") === "1",
    // Store pages linked with ?listing= before.
    store: params.get("store") || params.get("listing") || null,
    sort: sort === "price" || sort === "total" || sort === "fastest" ? sort : null,
  };
}

/** The params with these filters in place of any before; other params are kept. */
export function writeFilters(params: URLSearchParams, filters: Filters): URLSearchParams {
  const next = new URLSearchParams(params);
  for (const key of ["condition", "format", "signed", "store", "listing", "sort"]) {
    next.delete(key);
  }
  if (filters.condition !== "ALL") next.set("condition", filters.condition.toLowerCase());
  if (filters.format) next.set("format", filters.format);
  if (filters.signed) next.set("signed", "1");
  if (filters.store) next.set("store", filters.store);
  if (filters.sort) next.set("sort", filters.sort);
  return next;
}

/** Total and fastest need a place; with one, total is the default. */
export function effectiveSort(filters: Filters, hasPlace: boolean): Sort {
  if (!hasPlace) return "price";
  return filters.sort ?? "total";
}

export function applyFilters(copies: Copy[], filters: Filters): Copy[] {
  return copies.filter(
    (copy) =>
      (filters.condition === "ALL" || copy.group === filters.condition) &&
      (!filters.format || copy.publication.productForm === filters.format) &&
      (!filters.signed || copy.offer.signed) &&
      (!filters.store || copy.offer.storeId === filters.store),
  );
}

// Order.

function slowestDay(copy: Copy): number {
  const delivery = copy.reachable ? copy.store.delivery : null;
  return delivery?.maxDays ?? delivery?.minDays ?? Number.POSITIVE_INFINITY;
}

function totalKobo(copy: Copy): number {
  return copy.priceKobo + (copy.deliveryKobo ?? 0);
}

/** Copies that reach the place first; then cheaper, better kept, sooner, better known. */
function compare(a: Copy, b: Copy, sort: Sort): number {
  if (sort !== "price" && a.reachable !== b.reachable) return a.reachable ? -1 : 1;
  const byKey =
    sort === "fastest"
      ? slowestDay(a) - slowestDay(b) || totalKobo(a) - totalKobo(b)
      : sort === "total"
        ? totalKobo(a) - totalKobo(b)
        : a.priceKobo - b.priceKobo;
  return (
    byKey ||
    conditionRank(a.offer.condition) - conditionRank(b.offer.condition) ||
    slowestDay(a) - slowestDay(b) ||
    b.store.ordersCompleted - a.store.ordersCompleted
  );
}

export function sortCopies(copies: Copy[], sort: Sort): Copy[] {
  return [...copies].sort((a, b) => compare(a, b, sort));
}

/**
 * The copy the buy box offers: the cheapest with delivery that reaches the chosen place,
 * or the cheapest at all with no place. Null when none reaches it.
 */
export function bestCopy(copies: Copy[], hasPlace: boolean): Copy | null {
  const candidates = hasPlace ? copies.filter((copy) => copy.reachable) : copies;
  return sortCopies(candidates, hasPlace ? "total" : "price")[0] ?? null;
}

// Summaries.

export type PriceFloor = { fromKobo: number; count: number };

/** "New from ₦X (n) · Used from ₦Y (n)". */
export function priceFloors(copies: Copy[]): Record<ConditionGroup, PriceFloor | null> {
  const floor = (group: ConditionGroup): PriceFloor | null => {
    const inGroup = copies.filter((copy) => copy.group === group);
    if (inGroup.length === 0) return null;
    return {
      fromKobo: Math.min(...inGroup.map((copy) => copy.priceKobo)),
      count: inGroup.length,
    };
  };
  return { NEW: floor("NEW"), USED: floor("USED") };
}

export type Facets = {
  conditions: Record<ConditionGroup, number>;
  formats: { value: string; label: string; count: number }[];
  signed: number;
};

export function facets(copies: Copy[]): Facets {
  const formats = new Map<string, number>();
  for (const copy of copies) {
    const form = copy.publication.productForm;
    formats.set(form, (formats.get(form) ?? 0) + 1);
  }
  return {
    conditions: {
      NEW: copies.filter((copy) => copy.group === "NEW").length,
      USED: copies.filter((copy) => copy.group === "USED").length,
    },
    formats: [...formats.entries()]
      // OTHER has no label of its own: the store didn't say.
      .map(([value, count]) => ({ value, label: formatProductForm(value) || "Other", count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    signed: copies.filter((copy) => copy.offer.signed).length,
  };
}

// Words.

/** "Paperback · 2nd edition · Vol. 2 · French · Signed": the language only when it isn't
 *  the work's own. Empty when there's nothing to say. */
export function editionLine(copy: Copy, workLanguage?: string | null): string {
  const edition = copy.publication;
  const parts = [formatProductForm(edition.productForm)].filter(Boolean);
  if (edition.edition) parts.push(edition.edition);
  if (edition.volumeNumber != null) parts.push(`Vol. ${edition.volumeNumber}`);
  if (edition.language && edition.language !== workLanguage) {
    parts.push(languageName(edition.language));
  }
  if (copy.offer.signed) parts.push("Signed");
  return parts.join(" · ");
}

/** "2 in stock" when few are left: a plain fact, never a warning, so buyers aren't rushed.
 *  Not for a single second-hand copy: each one is unique, so saying it on most cards would
 *  be noise. */
export function stockNote(copy: Copy): string | null {
  const { stock } = copy.offer;
  if (stock > 3 || (stock === 1 && copy.group === "USED")) return null;
  return `${stock} in stock`;
}

/** What the cart calls this copy: "Paperback · Very Good · Signed". */
export function describeCopy(copy: Copy): string {
  return [
    formatProductForm(copy.publication.productForm),
    copy.offer.condition,
    copy.offer.signed ? "Signed" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** "1–3 days", "2 days", "up to 5 days", "2+ days"; null with no window. */
export function deliveryWindow(minDays?: number | null, maxDays?: number | null): string | null {
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  if (minDays != null && maxDays != null) {
    return minDays === maxDays ? days(maxDays) : `${minDays}–${maxDays} days`;
  }
  if (maxDays != null) return `up to ${days(maxDays)}`;
  if (minDays != null) return `${minDays}+ days`;
  return null;
}

/**
 * The browse page's state lives in its URL, so every view can be linked, crawled and
 * restored with Back:
 *
 *   /books?q=dragon&genre=<id>&condition=used&format=paperback&price=3000-6000&sort=price
 *
 * A value at its default is left out. The page number never goes in the URL: "Show more"
 * adds pages in place, and Back gets them from the query cache.
 */
import type { ConditionGroup } from "@/lib/condition";
import { PRODUCT_FORMS, formatProductForm } from "@/lib/api/publication";
import type { PriceBand, ShelfSort, WorksForSaleParams } from "@customer/api";

export const PAGE_SIZE = 24;

export const SORT_OPTIONS: readonly { value: ShelfSort; label: string }[] = [
  { value: "listed", label: "Recently listed" },
  { value: "price", label: "Lowest price" },
  { value: "title", label: "Title A–Z" },
];

const DEFAULT_SORT: ShelfSort = "listed";

/** Naira; null is open. */
export type PriceRange = { min: number | null; max: number | null };

export type BrowseParams = {
  /** Trimmed; "" when there's no search. */
  q: string;
  genre: string | null;
  condition: ConditionGroup | null;
  /** A productForm, e.g. PAPERBACK. */
  format: string | null;
  price: PriceRange | null;
  sort: ShelfSort;
};

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

/** No search, no filters, the default order: `/books`. */
export const ALL_BOOKS: BrowseParams = {
  q: "",
  genre: null,
  condition: null,
  format: null,
  price: null,
  sort: "listed",
};

const GENRE_ID = /^[0-9a-f]{24}$/i;
const FORMATS: readonly string[] = PRODUCT_FORMS.map((form) => form.value);

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function readCondition(value: string): ConditionGroup | null {
  const upper = value.toUpperCase();
  return upper === "NEW" || upper === "USED" ? upper : null;
}

function readFormat(value: string): string | null {
  const upper = value.toUpperCase();
  return FORMATS.includes(upper) ? upper : null;
}

function readSort(value: string): ShelfSort {
  return SORT_OPTIONS.some((option) => option.value === value) ? (value as ShelfSort) : DEFAULT_SORT;
}

/** "under-3000", "3000-6000" or "over-12000"; anything else is no price filter. */
export function readPrice(value: string): PriceRange | null {
  const under = /^under-(\d+)$/.exec(value);
  if (under) return Number(under[1]) > 0 ? { min: null, max: Number(under[1]) } : null;
  const over = /^over-(\d+)$/.exec(value);
  if (over) return { min: Number(over[1]), max: null };
  const between = /^(\d+)-(\d+)$/.exec(value);
  if (between && Number(between[2]) > Number(between[1])) {
    return { min: Number(between[1]), max: Number(between[2]) };
  }
  return null;
}

export function priceParam(range: PriceRange): string {
  if (range.min == null) return `under-${range.max}`;
  if (range.max == null) return `over-${range.min}`;
  return `${range.min}-${range.max}`;
}

export function readBrowseParams(search: SearchParamsRecord): BrowseParams {
  const genre = first(search.genre);
  return {
    q: first(search.q),
    genre: GENRE_ID.test(genre) ? genre.toLowerCase() : null,
    condition: readCondition(first(search.condition)),
    format: readFormat(first(search.format)),
    price: readPrice(first(search.price)),
    sort: readSort(first(search.sort)),
  };
}

/** The URL for `current` with `change` applied. */
export function browseHref(current: BrowseParams, change: Partial<BrowseParams> = {}): string {
  const next = { ...current, ...change };
  const query = new URLSearchParams();
  const q = next.q.trim();
  if (q) query.set("q", q);
  if (next.genre) query.set("genre", next.genre);
  if (next.condition) query.set("condition", next.condition.toLowerCase());
  if (next.format) query.set("format", next.format.toLowerCase());
  if (next.price && (next.price.min != null || next.price.max != null)) {
    query.set("price", priceParam(next.price));
  }
  if (next.sort !== DEFAULT_SORT) query.set("sort", next.sort);
  const qs = query.toString();
  return qs ? `/books?${qs}` : "/books";
}

/** Every filter and the search cleared; the order kept. */
export const CLEARED: Partial<BrowseParams> = {
  q: "",
  genre: null,
  condition: null,
  format: null,
  price: null,
};

/** The filters in the rail (not the search or the order). */
export function filterCount(params: BrowseParams): number {
  return [params.genre, params.condition, params.format, params.price].filter((value) => value != null)
    .length;
}

export function toApiParams(params: BrowseParams): WorksForSaleParams {
  return {
    search: params.q || undefined,
    genre: params.genre ?? undefined,
    condition: params.condition ?? undefined,
    format: params.format ?? undefined,
    minPrice: params.price?.min ?? undefined,
    maxPrice: params.price?.max ?? undefined,
    sort: params.sort,
  };
}

export function bandRange(band: PriceBand): PriceRange {
  const amount = (value: string | null | undefined) => (value == null ? null : Number(value));
  return { min: amount(band.min), max: amount(band.max) };
}

export function samePrice(a: PriceRange | null, b: PriceRange | null): boolean {
  return a?.min === b?.min && a?.max === b?.max;
}

const naira = (amount: number) => `₦${new Intl.NumberFormat("en-NG").format(amount)}`;

export function priceLabel(range: PriceRange): string {
  if (range.min == null) return `Under ${naira(range.max ?? 0)}`;
  if (range.max == null) return `Over ${naira(range.min)}`;
  return `${naira(range.min)}–${new Intl.NumberFormat("en-NG").format(range.max)}`;
}

export function conditionLabel(condition: ConditionGroup): string {
  return condition === "NEW" ? "New" : "Used";
}

export function formatLabel(format: string): string {
  return formatProductForm(format) || "Other";
}

/**
 * The home page's shelves after "Just listed", chosen from what's for sale. The candidates,
 * in order; a shelf is fetched only if the counts say it has enough books, and only the
 * first few are shown, so a thin catalog never shows a near-empty shelf.
 */
import type { ConditionGroup } from "@/lib/condition";
import type { GenreFacet, ShelfFacets } from "@customer/api";
import { bandRange, priceLabel, type BrowseParams } from "../books/browse-params";
import { SHELF_BOOKS } from "./shelf";

/** Books fetched for a shelf: as many as it shows. */
export const SHELF_SIZE = SHELF_BOOKS;
const MIN_BOOKS = 4;
const MAX_SHELVES = 3;

export type HomeShelf = {
  key: string;
  title: string;
  /** In pencil beside the title. */
  note?: string;
  /** The browse filters it shows, for its books and its "See all". */
  filters: Partial<BrowseParams>;
  count: number;
};

/** Top-level genres (and those whose parent has no books here), most books first. */
export function topGenres(genres: GenreFacet[]): GenreFacet[] {
  const ids = new Set(genres.map((genre) => genre.id));
  return genres.filter((genre) => !genre.parentId || !ids.has(genre.parentId));
}

/** `total` is every book for sale: a shelf with all of them would repeat "Just listed". */
export function pickShelves(facets: ShelfFacets, total: number): HomeShelf[] {
  const conditionCount = (value: ConditionGroup) =>
    facets.conditions.find((facet) => facet.value === value)?.count ?? 0;
  const cheapest = facets.prices.find((band) => band.min == null && band.max != null);
  const [firstGenre, secondGenre] = topGenres(facets.genres);
  const genreShelf = (genre: GenreFacet | undefined): HomeShelf | null =>
    genre
      ? { key: `genre-${genre.id}`, title: genre.name, filters: { genre: genre.id }, count: genre.count }
      : null;

  const candidates: (HomeShelf | null)[] = [
    {
      key: "used",
      title: "Second-hand finds",
      note: "graded honestly, flaws and all",
      filters: { condition: "USED" },
      count: conditionCount("USED"),
    },
    cheapest
      ? {
          key: "cheapest",
          title: priceLabel(bandRange(cheapest)),
          filters: { price: bandRange(cheapest) },
          count: cheapest.count,
        }
      : null,
    genreShelf(firstGenre),
    { key: "new", title: "Brand new", filters: { condition: "NEW" }, count: conditionCount("NEW") },
    genreShelf(secondGenre),
  ];
  return candidates
    .filter((shelf): shelf is HomeShelf => shelf != null && shelf.count >= MIN_BOOKS && shelf.count < total)
    .slice(0, MAX_SHELVES);
}

/** Enough books to show the shelf once fetched. */
export function fullEnough(count: number): boolean {
  return count >= MIN_BOOKS;
}

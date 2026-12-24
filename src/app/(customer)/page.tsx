import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { POLICY_PATHS } from "@/content/policies";
import { BRAND } from "@/lib/business";
import type { BaseResponse } from "@/lib/model";
import {
  readStoresForSale,
  readWorksForSale,
  type ShelfResponse,
  type StoreForSale,
} from "@customer/api";
import { BookCard } from "./books/book-card";
import { ALL_BOOKS, browseHref, toApiParams } from "./books/browse-params";
import { GenreTiles } from "./_home/genre-tiles";
import { HomeHero, heroCovers } from "./_home/hero";
import { SHELF_ITEM, Shelf } from "./_home/shelf";
import { SHELF_SIZE, fullEnough, pickShelves, topGenres } from "./_home/shelves";
import { StoreCard } from "./_home/store-card";
import { TrustStrip } from "./_home/trust-strip";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const STORES = 12;
const MIN_GENRE_TILES = 2;
const MIN_STORES = 2;

/** Null when it fails: that section is left out, not the page. */
async function read<T>(url: string): Promise<T | null> {
  try {
    return await apiFetch<T>(url);
  } catch {
    return null;
  }
}

function SeeAll({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline"
    >
      See all
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

const bookCount = (count: number) =>
  `${count.toLocaleString("en-NG")} ${count === 1 ? "book" : "books"}`;

/**
 * Everything here comes from what's for sale, in two rounds: the newest books (with the
 * counts that decide the rest) and the stores, then the shelves the counts say are worth
 * showing. Each section leaves itself out when it has nothing to show.
 */
export default async function HomePage() {
  const [latest, stores] = await Promise.all([
    read<ShelfResponse>(readWorksForSale({ sort: "listed", page: 1, size: SHELF_SIZE })),
    read<BaseResponse<StoreForSale[]>>(readStoresForSale(STORES)),
  ]);
  const newest = latest?.data ?? [];
  const total = latest?.pagination?.totalResults ?? 0;
  const genres = latest?.facets ? topGenres(latest.facets.genres) : [];
  const picked = latest?.facets ? pickShelves(latest.facets, total) : [];

  const shelves = (
    await Promise.all(
      picked.map(async (shelf) => {
        const filters = { ...ALL_BOOKS, ...shelf.filters };
        const res = await read<ShelfResponse>(
          readWorksForSale({ ...toApiParams(filters), facets: false, page: 1, size: SHELF_SIZE }),
        );
        return { ...shelf, href: browseHref(filters), books: res?.data ?? [] };
      }),
    )
  ).filter((shelf) => fullEnough(shelf.books.length));
  const storeList = stores?.data ?? [];

  return (
    <div>
      <HomeHero covers={heroCovers(newest)} total={total} genres={genres} />
      <TrustStrip />

      {newest.length > 0 ? (
        <Shelf
          id="just-listed"
          title="Just listed"
          meta={bookCount(total)}
          action={<SeeAll href="/books" />}
          className="storefront-shelf"
        >
          {newest.map((book, index) => (
            <li key={book.id} className={SHELF_ITEM}>
              <BookCard book={book} level="h3" animationDelay={Math.min(index, 6) * 40} />
            </li>
          ))}
        </Shelf>
      ) : null}

      {genres.length >= MIN_GENRE_TILES ? <GenreTiles genres={genres} /> : null}

      {shelves.map((shelf) => (
        <Shelf
          key={shelf.key}
          id={shelf.key}
          title={shelf.title}
          meta={bookCount(shelf.count)}
          action={<SeeAll href={shelf.href} />}
        >
          {shelf.books.map((book) => (
            <li key={book.id} className={SHELF_ITEM}>
              <BookCard book={book} level="h3" />
            </li>
          ))}
        </Shelf>
      ))}

      {storeList.length >= MIN_STORES ? (
        <Shelf id="stores" title={`Stores on ${BRAND}`} className="border-t border-border">
          {storeList.map((store) => (
            <li key={store.id} className="w-64 shrink-0 snap-start">
              <StoreCard store={store} />
            </li>
          ))}
        </Shelf>
      ) : null}

      <section className="storefront-hero-accent">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between md:py-14">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              Have books to sell?
            </h2>
            <p className="storefront-hero-muted mt-2">Open a store on {BRAND}.</p>
          </div>
          <Link
            href={POLICY_PATHS.sell}
            className="inline-flex shrink-0 items-center gap-2 bg-[var(--accent-bold-foreground)] px-5 py-3 text-sm font-semibold text-[var(--accent-bold)] transition-opacity hover:opacity-90"
          >
            How selling works
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}

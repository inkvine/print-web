import Link from "next/link";
import type { Metadata } from "next";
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
import { SectionBreak } from "./brand";
import { ALL_BOOKS, browseHref, toApiParams } from "./books/browse-params";
import { GenreTiles } from "./_home/genre-tiles";
import { HomeHero } from "./_home/hero";
import { KeyFacts } from "./_home/key-facts";
import { Shelf } from "./_home/shelf";
import { SHELF_SIZE, fullEnough, pickShelves, topGenres } from "./_home/shelves";
import { StoreCard } from "./_home/store-card";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Two rows on a wide screen. */
const STORES = 8;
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
    <Link href={href} className="text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2">
      See all
    </Link>
  );
}

function SellBand() {
  return (
    <section aria-labelledby="sell-heading" className="mt-auto">
      <div className="sell-band">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-5 px-4 pb-12 pt-[52px] sm:px-6">
          <div className="space-y-1.5">
            <p className="typed-label">For booksellers</p>
            <h2 id="sell-heading" className="font-display text-[28px] font-bold leading-tight md:text-[32px]">
              Have books to sell?
            </h2>
            <p className="text-[17px]">Open a store on {BRAND}.</p>
          </div>
          <Link
            href={POLICY_PATHS.sell}
            className="worn-btn-alt inline-flex min-h-[50px] items-center bg-primary px-6 text-base font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            How selling works
          </Link>
        </div>
      </div>
    </section>
  );
}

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
    <div className="page-fill relative">
      <div>
        <HomeHero />
        <KeyFacts />

        {newest.length > 0 ? (
          <Shelf id="just-listed" title="Just listed" action={<SeeAll href="/books" />} books={newest} />
        ) : null}

        {genres.length >= MIN_GENRE_TILES ? <GenreTiles genres={genres} /> : null}

        {shelves.map((shelf) => (
          <Shelf
            key={shelf.key}
            id={shelf.key}
            title={shelf.title}
            note={shelf.note}
            action={<SeeAll href={shelf.href} />}
            books={shelf.books}
          />
        ))}

        {/* The break only sits between two sections on the same paper. Without stores the sell
            band follows the shelves, and its torn edge is the break. */}
        {storeList.length >= MIN_STORES && (
          <>
            <SectionBreak />
            <section id="stores" aria-labelledby="stores-heading" className="relative">
              <span aria-hidden className="stain right-[6%] top-6 h-14 w-[70px]" />
              <div className="mx-auto max-w-6xl px-4 pb-[52px] pt-10 sm:px-6">
                <h2 id="stores-heading" className="font-display text-2xl font-bold md:text-[28px]">
                  Stores on {BRAND}
                </h2>
                <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {storeList.map((store) => (
                    <li key={store.id}>
                      <StoreCard store={store} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </>
        )}
      </div>

      <SellBand />
    </div>
  );
}


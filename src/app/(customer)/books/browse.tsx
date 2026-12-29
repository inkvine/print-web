"use client";

import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { workKeys } from "@/lib/api/query-keys";
import {
  readWorksForSale,
  type ShelfResponse,
  type ShelfSort,
  type ShelfWork,
} from "@customer/api";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { BookCard } from "./book-card";
import { BrowseFilters, FilterLink, type Navigate } from "./browse-filters";
import { BrowseSearch } from "./browse-search";
import {
  CLEARED,
  PAGE_SIZE,
  SORT_OPTIONS,
  browseHref,
  conditionLabel,
  filterCount,
  formatLabel,
  priceLabel,
  toApiParams,
  type BrowseParams,
} from "./browse-params";
import { storefrontFonts } from "../fonts";

const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString("en-NG")} ${count === 1 ? one : many}`;

function Chip({ href, label, onNavigate }: { href: string; label: string; onNavigate: Navigate }) {
  return (
    <FilterLink
      href={href}
      onNavigate={onNavigate}
      nofollow
      aria-label={`Remove ${label}`}
      className="worn-chip inline-flex min-h-9 items-center gap-2 border-[1.5px] border-foreground px-3 text-sm font-bold text-foreground transition-colors hover:bg-[var(--surface-hover)]"
    >
      {label}
      <X className="size-3.5" strokeWidth={2.4} aria-hidden />
    </FilterLink>
  );
}

function CardSkeletons({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} aria-hidden>
          <div className="aspect-[2/3] animate-pulse rounded-lg bg-muted" />
          <div className="mt-3 h-3 w-1/3 animate-pulse bg-muted" />
          <div className="mt-2 h-4 w-4/5 animate-pulse bg-muted" />
          <div className="mt-2 h-3 w-1/2 animate-pulse bg-muted" />
          <div className="mt-3 h-4 w-1/3 animate-pulse bg-muted" />
        </li>
      ))}
    </>
  );
}

/**
 * The books for sale with the filters in `params`. The server renders the first page
 * (`initial`); "Show more" adds pages here. Every filter is a URL: choosing one navigates,
 * and the server sends the new first page while this one dims.
 */
export function Browse({
  params,
  initial,
  sellHref,
}: {
  params: BrowseParams;
  /** Null when the server couldn't read it: the page fetches it here instead. */
  initial: ShelfResponse | null;
  /** The guide to selling, for when nothing is for sale yet. Passed in so the policy texts
   *  stay out of this page's script. */
  sellHref: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const request = useMemo(() => toApiParams(params), [params]);
  const query = useInfiniteQuery({
    queryKey: workKeys.forSale(readWorksForSale(request)),
    queryFn: ({ pageParam }) =>
      apiFetch<ShelfResponse>(
        readWorksForSale({ ...request, page: pageParam, size: PAGE_SIZE, facets: pageParam === 1 }),
      ),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination && last.pagination.page < last.pagination.totalPages
        ? last.pagination.page + 1
        : undefined,
    initialData: initial ? { pages: [initial], pageParams: [1] } : undefined,
    staleTime: 60_000,
  });

  const navigate = useCallback<Navigate>(
    (href) => {
      // Back to the top of the results if they're scrolled past, since they start again.
      if (top.current && top.current.getBoundingClientRect().top < 0) {
        top.current.scrollIntoView({ block: "start" });
      }
      startTransition(() => router.push(href, { scroll: false }));
    },
    [router],
  );
  const search = useCallback(
    (q: string) => startTransition(() => router.replace(browseHref(params, { q }), { scroll: false })),
    [router, params],
  );

  const firstPage = query.data?.pages[0];
  const facets = firstPage?.facets ?? null;
  const total = firstPage?.pagination?.totalResults ?? 0;
  const books = useMemo(() => {
    // A book listed while paging moves everything along by one; show it once.
    const seen = new Set<string>();
    const out: ShelfWork[] = [];
    for (const page of query.data?.pages ?? []) {
      for (const book of page.data) {
        if (seen.has(book.id)) continue;
        seen.add(book.id);
        out.push(book);
      }
    }
    return out;
  }, [query.data]);

  const genre = params.genre ? facets?.genres.find((facet) => facet.id === params.genre) : undefined;
  const heading = params.q ? `Results for “${params.q}”` : (genre?.name ?? "Books");
  // Nothing found says so below.
  const countLine =
    total > 0 ? `${plural(total, "book", "books")}${params.q && genre ? ` in ${genre.name}` : ""}` : null;
  const filters = filterCount(params);
  const anyFilter = filters > 0 || params.q !== "";

  const chips = [
    params.genre ? { key: "genre", label: genre?.name ?? "Genre", change: { genre: null } } : null,
    params.condition
      ? { key: "condition", label: conditionLabel(params.condition), change: { condition: null } }
      : null,
    params.format ? { key: "format", label: formatLabel(params.format), change: { format: null } } : null,
    params.price ? { key: "price", label: priceLabel(params.price), change: { price: null } } : null,
  ].filter((chip) => chip != null);

  const filterPanel = facets ? (
    <BrowseFilters params={params} facets={facets} onNavigate={navigate} />
  ) : null;

  return (
    <div>
      <div ref={top} className="scroll-mt-24">
        <h1 className="ink text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
          {heading}
        </h1>
        <p
          className="mt-1.5 flex min-h-6 flex-wrap items-baseline gap-x-3.5 gap-y-1 text-muted-foreground"
          aria-live="polite"
        >
          <span>{countLine}</span>
          {countLine && params.condition === "USED" ? (
            <span className="pencil text-xl">every one with a past life</span>
          ) : null}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <BrowseSearch query={params.q} onSearch={search} className="sm:max-w-[520px]" />
        <div className="flex items-center justify-between gap-3 sm:ml-auto">
          {filterPanel ? (
            <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
              <DrawerTrigger asChild>
                <Button variant="outline" className="worn-btn min-h-11 border-[1.5px] border-[var(--field-edge)] bg-card hover:bg-[var(--surface-hover)] hover:text-foreground lg:hidden">
                  <SlidersHorizontal aria-hidden />
                  Filters{filters > 0 ? ` (${filters})` : ""}
                </Button>
              </DrawerTrigger>
              <DrawerContent className={`storefront-layer ${storefrontFonts}`}>
                <DrawerHeader className="text-left">
                  <DrawerTitle className="font-display text-xl font-bold">Filters</DrawerTitle>
                </DrawerHeader>
                <div
                  className={cn(
                    "min-h-0 overflow-y-auto px-4 pb-2 transition-opacity",
                    pending && "opacity-60",
                  )}
                >
                  {filterPanel}
                </div>
                <DrawerFooter className="flex-row gap-2 border-t border-border">
                  {filters > 0 ? (
                    <FilterLink
                      href={browseHref(params, { ...CLEARED, q: params.q })}
                      onNavigate={navigate}
                      nofollow
                      className={cn(buttonVariants({ variant: "outline" }), "worn-btn flex-1 hover:bg-[var(--surface-hover)] hover:text-foreground")}
                    >
                      Clear
                    </FilterLink>
                  ) : null}
                  <DrawerClose asChild>
                    <Button className="worn-btn flex-1">
                      {pending ? "Updating…" : `Show ${plural(total, "book", "books")}`}
                    </Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          ) : (
            <span />
          )}
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort by</span>
            <select
              value={params.sort}
              onChange={(event) =>
                navigate(browseHref(params, { sort: event.target.value as ShelfSort }))
              }
              className="field worn-chip min-h-11 px-2.5 text-sm"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {chips.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Chip
              key={chip.key}
              href={browseHref(params, chip.change)}
              label={chip.label}
              onNavigate={navigate}
            />
          ))}
          <FilterLink
            href={browseHref(params, { ...CLEARED, q: params.q })}
            onNavigate={navigate}
            nofollow
            className="px-1.5 text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
          >
            Clear all
          </FilterLink>
        </div>
      ) : null}

      <div className="mt-8 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
        {/* Stays in view while the results scroll, below the sticky header (h-16). A rail
            taller than the window scrolls on its own instead of losing its last section. */}
        <aside
          className="hidden lg:sticky lg:top-[5.5rem] lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto"
          aria-label="Filters"
        >
          {filterPanel ? (
            <div className={cn("sheet px-5 py-1.5 transition-opacity", pending && "opacity-60")}>
              {filterPanel}
            </div>
          ) : null}
        </aside>

        <section
          aria-label="Books"
          aria-busy={pending || query.isFetching}
          className={cn("transition-opacity", pending && "opacity-50")}
        >
          {query.isPending ? (
            <ul className="shelf-grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
              <CardSkeletons count={8} />
            </ul>
          ) : query.isError && books.length === 0 ? (
            <div className="sheet px-6 py-14 text-center">
              <p className="text-muted-foreground">We couldn&apos;t load the books.</p>
              <Button variant="outline" className="worn-btn mt-4 border-[1.5px] border-foreground bg-card hover:bg-[var(--surface-hover)] hover:text-foreground" onClick={() => query.refetch()}>
                Try again
              </Button>
            </div>
          ) : books.length === 0 ? (
            <div className="sheet px-6 py-14 text-center">
              {anyFilter ? (
                <>
                  <p className="font-display text-xl font-bold">No books match</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {filters > 0 ? "Try fewer filters." : "Try another search."}
                  </p>
                  <FilterLink
                    href={browseHref(params, filters > 0 ? { ...CLEARED, q: params.q } : CLEARED)}
                    onNavigate={navigate}
                    nofollow
                    className="worn-btn mt-5 inline-flex min-h-11 items-center bg-primary px-5 text-sm font-bold text-primary-foreground hover:opacity-90"
                  >
                    {filters > 0 ? "Clear filters" : "Clear search"}
                  </FilterLink>
                </>
              ) : (
                <>
                  <p className="font-display text-xl font-bold">No books for sale yet</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Stores are adding their books. Check back soon.
                  </p>
                  <Link
                    href={sellHref}
                    className="mt-5 inline-flex text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
                  >
                    Have books to sell?
                  </Link>
                </>
              )}
            </div>
          ) : (
            <>
              <ul className="shelf-grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
                {books.map((book, index) => (
                  <li key={book.id}>
                    <BookCard book={book} eager={index < 4} />
                  </li>
                ))}
                {query.isFetchingNextPage ? <CardSkeletons count={4} /> : null}
              </ul>
              <div className="mt-10 flex flex-col items-center gap-3">
                {total > books.length ? (
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    Showing {books.length.toLocaleString("en-NG")} of {plural(total, "book", "books")}
                  </p>
                ) : null}
                {query.hasNextPage ? (
                  <Button
                    variant="outline"
                    className="worn-btn h-auto min-h-[46px] border-[1.5px] border-foreground bg-card px-[22px] text-[15px] font-bold hover:bg-[var(--surface-hover)] hover:text-foreground"
                    onClick={() => query.fetchNextPage()}
                    disabled={query.isFetchingNextPage}
                  >
                    {query.isFetchingNextPage ? "Loading…" : "Show more books"}
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

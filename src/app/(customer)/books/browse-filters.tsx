"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { Check, ChevronLeft } from "lucide-react";
import type { ConditionGroup } from "@/lib/condition";
import type { GenreFacet, ShelfFacets } from "@customer/api";
import { cn } from "@/lib/utils";
import {
  bandRange,
  browseHref,
  conditionLabel,
  formatLabel,
  priceLabel,
  samePrice,
  type BrowseParams,
} from "./browse-params";

export type Navigate = (href: string) => void;

/** A real link, so filters work without JavaScript and can be crawled; a plain click
 *  navigates in place (`onNavigate`) and keeps the scroll position. */
export function FilterLink({
  href,
  onNavigate,
  nofollow = false,
  className,
  children,
  ...rest
}: {
  href: string;
  onNavigate: Navigate;
  /** For filters search engines shouldn't follow: every combination is a URL. */
  nofollow?: boolean;
  className?: string;
  children: ReactNode;
  "aria-current"?: "true";
  "aria-label"?: string;
}) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onNavigate(href);
  }
  return (
    <Link
      href={href}
      scroll={false}
      rel={nofollow ? "nofollow" : undefined}
      onClick={onClick}
      className={className}
      {...rest}
    >
      {children}
    </Link>
  );
}

function Option({
  href,
  active,
  count,
  nofollow,
  onNavigate,
  children,
  nested,
}: {
  href: string;
  active: boolean;
  count?: number;
  nofollow?: boolean;
  onNavigate: Navigate;
  children: ReactNode;
  /** A list under this option, inside its item. */
  nested?: ReactNode;
}) {
  return (
    <li>
      <FilterLink
        href={href}
        onNavigate={onNavigate}
        nofollow={nofollow}
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex min-h-[34px] items-center gap-1.5 text-sm text-foreground underline-offset-4",
          active ? "font-bold" : "hover:underline",
        )}
      >
        {active ? (
          <Check className="size-4 shrink-0 text-accent" strokeWidth={2.4} aria-hidden />
        ) : (
          <span aria-hidden className="w-4 shrink-0" />
        )}
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {count != null ? (
          <span className="font-typed text-xs tabular-nums text-muted-foreground">{count}</span>
        ) : null}
      </FilterLink>
      {nested}
    </li>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-dashed border-[var(--rule-soft)] py-3.5 last:border-b-0">
      <h2 className="typed-label typed-small mb-1.5">{title}</h2>
      {children}
    </section>
  );
}

const TOP_GENRES = 8;

/** No genre chosen: the top-level genres. Chosen: the genres above it and the ones under it.
 *  A genre whose parent has no books here counts as top-level. */
function genreView(genres: GenreFacet[], selectedId: string | null) {
  const byId = new Map(genres.map((genre) => [genre.id, genre]));
  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;
  if (!selected) {
    return {
      selected: null,
      trail: [],
      options: genres.filter((genre) => !genre.parentId || !byId.has(genre.parentId)),
    };
  }
  const trail: GenreFacet[] = [];
  const seen = new Set([selected.id]);
  let parentId = selected.parentId;
  while (parentId && byId.has(parentId) && !seen.has(parentId)) {
    const parent = byId.get(parentId)!;
    trail.unshift(parent);
    seen.add(parent.id);
    parentId = parent.parentId;
  }
  return { selected, trail, options: genres.filter((genre) => genre.parentId === selected.id) };
}

function GenreFilter({
  params,
  genres,
  onNavigate,
}: {
  params: BrowseParams;
  genres: GenreFacet[];
  onNavigate: Navigate;
}) {
  const [showAll, setShowAll] = useState(false);
  const { selected, trail, options } = genreView(genres, params.genre);
  // Capped under a chosen genre too, so the rail stays short enough to stick in view.
  const shown = showAll ? options : options.slice(0, TOP_GENRES);
  const back = (label: string, genre: string | null) => (
    <FilterLink
      href={browseHref(params, { genre })}
      onNavigate={onNavigate}
      className="flex min-h-[34px] items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      <ChevronLeft className="size-4 shrink-0" strokeWidth={2} aria-hidden />
      {label}
    </FilterLink>
  );
  const list = (className?: string) =>
    shown.length > 0 ? (
      <ul className={className}>
        {shown.map((genre) => (
          <Option
            key={genre.id}
            href={browseHref(params, { genre: genre.id })}
            active={false}
            count={genre.count}
            onNavigate={onNavigate}
          >
            {genre.name}
          </Option>
        ))}
      </ul>
    ) : null;

  return (
    <Section title="Genre">
      {selected || params.genre ? (
        <div className="mb-1">
          {back("All genres", null)}
          {trail.map((genre) => (
            <div key={genre.id}>{back(genre.name, genre.id)}</div>
          ))}
        </div>
      ) : null}
      {selected ? (
        <ul>
          <Option
            href={browseHref(params)}
            active
            count={selected.count}
            onNavigate={onNavigate}
            nested={list("pl-[18px]")}
          >
            {selected.name}
          </Option>
        </ul>
      ) : (
        list()
      )}
      {!showAll && options.length > TOP_GENRES ? (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className={cn(
            "mt-1 min-h-[34px] pl-[22px] text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2",
            selected && "pl-10",
          )}
        >
          {selected ? `All ${options.length} in ${selected.name}` : `All ${options.length} genres`}
        </button>
      ) : null}
    </Section>
  );
}

const CONDITIONS: readonly ConditionGroup[] = ["NEW", "USED"];

/**
 * Genre, condition, format and price, each with what choosing it would give. A value with
 * no books is left out unless it's the one chosen, and a filter with nothing to choose
 * between is left out altogether. The rail on wide screens and the drawer on phones.
 */
export function BrowseFilters({
  params,
  facets,
  onNavigate,
}: {
  params: BrowseParams;
  facets: ShelfFacets;
  onNavigate: Navigate;
}) {
  const conditionCount = (value: ConditionGroup) =>
    facets.conditions.find((facet) => facet.value === value)?.count ?? 0;
  const conditions = CONDITIONS.filter(
    (value) => conditionCount(value) > 0 || params.condition === value,
  );
  const formats = facets.formats.filter(
    (facet) => facet.count > 0 || facet.value === params.format,
  );
  if (params.format && !formats.some((facet) => facet.value === params.format)) {
    formats.push({ value: params.format, count: 0 });
  }
  const bands = facets.prices.filter(
    (band) => band.count > 0 || samePrice(bandRange(band), params.price),
  );
  const chosenBandMissing =
    params.price != null && !bands.some((band) => samePrice(bandRange(band), params.price));

  return (
    <div>
      {facets.genres.length > 0 || params.genre ? (
        // Keyed by genre so "show all" starts folded again on each genre.
        <GenreFilter
          key={params.genre ?? "all"}
          params={params}
          genres={facets.genres}
          onNavigate={onNavigate}
        />
      ) : null}

      {conditions.length > 1 || params.condition ? (
        <Section title="Condition">
          <ul>
            <Option
              href={browseHref(params, { condition: null })}
              active={params.condition == null}
              nofollow
              onNavigate={onNavigate}
            >
              New and used
            </Option>
            {conditions.map((value) => (
              <Option
                key={value}
                href={browseHref(params, { condition: value })}
                active={params.condition === value}
                count={conditionCount(value)}
                nofollow
                onNavigate={onNavigate}
              >
                {conditionLabel(value)}
              </Option>
            ))}
          </ul>
        </Section>
      ) : null}

      {formats.length > 1 || params.format ? (
        <Section title="Format">
          <ul>
            <Option
              href={browseHref(params, { format: null })}
              active={params.format == null}
              nofollow
              onNavigate={onNavigate}
            >
              Any format
            </Option>
            {formats.map((facet) => (
              <Option
                key={facet.value}
                href={browseHref(params, { format: facet.value })}
                active={params.format === facet.value}
                count={facet.count}
                nofollow
                onNavigate={onNavigate}
              >
                {formatLabel(facet.value)}
              </Option>
            ))}
          </ul>
        </Section>
      ) : null}

      {bands.length > 1 || params.price ? (
        <Section title="Price">
          <ul>
            <Option
              href={browseHref(params, { price: null })}
              active={params.price == null}
              nofollow
              onNavigate={onNavigate}
            >
              Any price
            </Option>
            {bands.map((band) => {
              const range = bandRange(band);
              return (
                <Option
                  key={`${range.min}-${range.max}`}
                  href={browseHref(params, { price: range })}
                  active={samePrice(range, params.price)}
                  count={band.count}
                  nofollow
                  onNavigate={onNavigate}
                >
                  {priceLabel(range)}
                </Option>
              );
            })}
            {chosenBandMissing && params.price ? (
              <Option href={browseHref(params)} active count={0} nofollow onNavigate={onNavigate}>
                {priceLabel(params.price)}
              </Option>
            ) : null}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}

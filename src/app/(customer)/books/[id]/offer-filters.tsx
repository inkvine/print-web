"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Facets, Filters, Sort } from "./offer-list";

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "worn-chip min-h-10 border-[1.5px] px-3.5 text-sm font-bold transition-colors",
        pressed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-[var(--field-edge)] bg-card text-foreground hover:border-foreground",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Condition, format (only when copies come in more than one), signed (only if a copy is),
 * the store a link came from, and the order.
 */
export function OfferFilters({
  filters,
  facets,
  sort,
  hasPlace,
  storeName,
  onChange,
}: {
  filters: Filters;
  /** Counted over the linked store's copies when there is one. */
  facets: Facets;
  sort: Sort;
  hasPlace: boolean;
  /** The name of the store in `filters.store`, if it has copies here. */
  storeName: string | null;
  onChange: (next: Filters) => void;
}) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const total = facets.conditions.NEW + facets.conditions.USED;

  const sortBy = (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Sort by</span>
      <select
        value={sort}
        onChange={(event) => set({ sort: event.target.value as Sort })}
        className="field worn-chip min-h-10 px-2.5 text-sm"
      >
        <option value="price">Price</option>
        <option value="total" disabled={!hasPlace}>
          Price with delivery{hasPlace ? "" : " (choose your area)"}
        </option>
        <option value="fastest" disabled={!hasPlace}>
          Fastest delivery{hasPlace ? "" : " (choose your area)"}
        </option>
      </select>
    </label>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Condition">
          <Chip pressed={filters.condition === "ALL"} onClick={() => set({ condition: "ALL" })}>
            All ({total})
          </Chip>
          <Chip
            pressed={filters.condition === "NEW"}
            onClick={() => set({ condition: filters.condition === "NEW" ? "ALL" : "NEW" })}
          >
            New ({facets.conditions.NEW})
          </Chip>
          <Chip
            pressed={filters.condition === "USED"}
            onClick={() => set({ condition: filters.condition === "USED" ? "ALL" : "USED" })}
          >
            Used ({facets.conditions.USED})
          </Chip>
          {facets.signed > 0 ? (
            <Chip pressed={filters.signed} onClick={() => set({ signed: !filters.signed })}>
              Signed ({facets.signed})
            </Chip>
          ) : null}
        </div>
        {sortBy}
      </div>

      {facets.formats.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Format">
          {facets.formats.map((format) => (
            <Chip
              key={format.value}
              pressed={filters.format === format.value}
              onClick={() =>
                set({ format: filters.format === format.value ? null : format.value })
              }
            >
              {format.label} ({format.count})
            </Chip>
          ))}
        </div>
      ) : null}

      {filters.store && storeName ? (
        <button
          type="button"
          onClick={() => set({ store: null })}
          className="worn-chip inline-flex min-h-10 items-center gap-1.5 border-[1.5px] border-accent bg-[var(--tint-slate)] px-3.5 text-sm font-bold"
          aria-label={`Show copies from every store, not only ${storeName}`}
        >
          From {storeName}
          <X className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

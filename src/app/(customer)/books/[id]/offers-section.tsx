"use client";

import { Button } from "@/components/ui/button";
import { OfferCard } from "./offer-card";
import { OfferFilters } from "./offer-filters";
import { NO_FILTERS, type Copy, type Facets, type Filters, type Sort } from "./offer-list";

/** Every copy for sale, one card each, with filters and an order. */
export function OffersSection({
  copies,
  shown,
  facets,
  filters,
  sort,
  hasPlace,
  storeName,
  onFiltersChange,
  workTitle,
  workCover,
  workLanguage,
}: {
  copies: Copy[];
  /** `copies` filtered and sorted. */
  shown: Copy[];
  facets: Facets;
  filters: Filters;
  sort: Sort;
  hasPlace: boolean;
  storeName: string | null;
  onFiltersChange: (next: Filters) => void;
  workTitle: string;
  workCover: string | null;
  workLanguage?: string | null;
}) {
  return (
    <>
      <h2 className="font-display text-xl font-bold tracking-tight md:text-2xl">All copies</h2>
      {/* The filter chips show the counts; this tells a screen reader what a click did. */}
      <p className="sr-only" aria-live="polite">
        {shown.length === copies.length
          ? `${copies.length} ${copies.length === 1 ? "copy" : "copies"}`
          : `${shown.length} of ${copies.length} copies`}
      </p>

      <div className="mt-4">
        <OfferFilters
          filters={filters}
          facets={facets}
          sort={sort}
          hasPlace={hasPlace}
          storeName={storeName}
          onChange={onFiltersChange}
        />
      </div>

      {shown.length > 0 ? (
        <ul className="mt-6 space-y-3">
          {shown.map((copy) => (
            <OfferCard
              key={copy.offer.id}
              copy={copy}
              workTitle={workTitle}
              workCover={workCover}
              workLanguage={workLanguage}
            />
          ))}
        </ul>
      ) : (
        <div className="mt-6 border border-dashed border-border p-6 text-center">
          <p className="text-sm text-muted-foreground">No copies match.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => onFiltersChange({ ...NO_FILTERS, sort: filters.sort })}
          >
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}

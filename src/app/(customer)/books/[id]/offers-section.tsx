"use client";

import { Button } from "@/components/ui/button";
import { STAMP_TILTS } from "../../brand";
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
      <h2 className="font-display text-2xl font-bold md:text-[28px]">All copies</h2>
      {/* The filter chips show the counts; this tells a screen reader what a click did. */}
      <p className="sr-only" aria-live="polite">
        {shown.length === copies.length
          ? `${copies.length} ${copies.length === 1 ? "copy" : "copies"}`
          : `${shown.length} of ${copies.length} copies`}
      </p>

      <div className="mt-[18px]">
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
        <ul className="mt-[18px] space-y-3.5">
          {shown.map((copy, index) => (
            <OfferCard
              key={copy.offer.id}
              copy={copy}
              tilt={STAMP_TILTS[index % STAMP_TILTS.length]}
              workTitle={workTitle}
              workCover={workCover}
              workLanguage={workLanguage}
            />
          ))}
        </ul>
      ) : (
        <div className="sheet mt-[18px] p-6 text-center">
          <p className="text-sm text-muted-foreground">No copies match.</p>
          <Button
            type="button"
            variant="outline"
            className="worn-btn mt-3 border-[1.5px] border-foreground bg-card font-bold hover:bg-[var(--surface-hover)] hover:text-foreground"
            onClick={() => onFiltersChange({ ...NO_FILTERS, sort: filters.sort })}
          >
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}

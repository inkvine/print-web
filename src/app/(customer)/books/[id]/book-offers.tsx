"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { WorkOffers } from "@customer/api";
import { useCart } from "@customer/cart";
import type { ConditionGroup } from "@/lib/condition";
import { writeDeliverToCookie, deliverToPlace } from "@/lib/deliver-to";
import { SectionBreak } from "../../brand";
import { BuyBox } from "./buy-box";
import { DELIVER_TO_STATE_INPUT } from "./deliver-to-picker";
import { DeliveryProvider } from "./delivery";
import { MobileBuyBar } from "./mobile-buy-bar";
import {
  applyFilters,
  bestCopy,
  buildCopies,
  effectiveSort,
  facets,
  priceFloors,
  readFilters,
  sortCopies,
  writeFilters,
  type Filters,
} from "./offer-list";
import { OffersSection } from "./offers-section";

/**
 * The buy box and the copies list, which share filters, the delivery place and the cart.
 * Rendered as two siblings so the page's grid places each in its own area.
 *
 * Filters live in the URL, written with history.replaceState: the page is dynamic, so
 * router.replace would fetch it from the server again on every click.
 */
export function BookOffers({
  data,
  workTitle,
  workCover,
  workLanguage,
}: {
  data: WorkOffers;
  workTitle: string;
  workCover: string | null;
  workLanguage?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => readFilters(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const place = data.deliverTo;
  const hasPlace = place != null;
  const copies = useMemo(() => buildCopies(data), [data]);
  const storeCopies = useMemo(
    () => (filters.store ? copies.filter((copy) => copy.offer.storeId === filters.store) : []),
    [copies, filters.store],
  );
  const storeMissing = filters.store != null && storeCopies.length === 0;
  const scope = storeCopies.length > 0 ? storeCopies : copies;
  const sort = effectiveSort(filters, hasPlace);
  const shown = useMemo(
    () =>
      sortCopies(applyFilters(copies, storeMissing ? { ...filters, store: null } : filters), sort),
    [copies, filters, storeMissing, sort],
  );

  const { lines } = useCart();
  const cartCopiesByStore = useMemo(() => {
    const byStore = new Map<string, Set<string>>();
    for (const line of lines) {
      if (!line.storeId) continue;
      const ids = byStore.get(line.storeId) ?? new Set<string>();
      ids.add(line.storeInventoryId);
      byStore.set(line.storeId, ids);
    }
    return byStore;
  }, [lines]);

  const buyRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const focusPicker = useRef(false);

  useEffect(() => {
    if (pickerOpen && focusPicker.current) {
      focusPicker.current = false;
      document.getElementById(DELIVER_TO_STATE_INPUT)?.focus({ preventScroll: true });
    }
  }, [pickerOpen]);

  const openPicker = useCallback(() => {
    focusPicker.current = true;
    setPickerOpen(true);
    buyRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const savePlace = useCallback(
    (next: { state: string; lga: string }) => {
      const chosen = deliverToPlace(next.state, next.lga);
      if (!chosen) return;
      writeDeliverToCookie(chosen);
      setPickerOpen(false);
      startRefresh(() => router.refresh());
    },
    [router],
  );

  const changeFilters = useCallback(
    (next: Filters) => {
      const params = writeFilters(new URLSearchParams(window.location.search), next);
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      );
    },
    [pathname],
  );

  const showGroup = useCallback(
    (group: ConditionGroup) => {
      changeFilters({ ...filters, condition: group });
      listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [changeFilters, filters],
  );

  const best = useMemo(() => bestCopy(scope, hasPlace), [scope, hasPlace]);
  const watched = useMemo(() => [buyRef, listRef], []);

  const delivery = useMemo(
    () => ({ place, refreshing, openPicker, cartCopiesByStore }),
    [place, refreshing, openPicker, cartCopiesByStore],
  );

  return (
    <DeliveryProvider value={delivery}>
      <aside ref={buyRef} className="book-page-buy" aria-label="Buy this book">
        <BuyBox
          best={best}
          copyCount={scope.length}
          hasCopies={copies.length > 0}
          place={place}
          storeName={storeCopies[0]?.store.name ?? null}
          storeMissing={storeMissing}
          floors={priceFloors(scope)}
          onShortcut={showGroup}
          picker={{
            open: pickerOpen,
            onOpenChange: setPickerOpen,
            onSave: savePlace,
            saving: refreshing,
          }}
          workTitle={workTitle}
          workCover={workCover}
          workLanguage={workLanguage}
        />
      </aside>
      {copies.length > 0 ? (
        <section
          ref={listRef}
          id="buy"
          className="book-page-offers scroll-mt-28"
          aria-label="Copies for sale"
        >
          <SectionBreak className="mb-5" />
          <OffersSection
            copies={copies}
            shown={shown}
            facets={facets(scope)}
            filters={storeMissing ? { ...filters, store: null } : filters}
            sort={sort}
            hasPlace={hasPlace}
            storeName={storeCopies[0]?.store.name ?? null}
            onFiltersChange={changeFilters}
            workTitle={workTitle}
            workCover={workCover}
            workLanguage={workLanguage}
          />
        </section>
      ) : null}
      <MobileBuyBar best={best} watch={watched} workTitle={workTitle} workCover={workCover} />
    </DeliveryProvider>
  );
}

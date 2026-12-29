"use client";

import { createContext, useContext } from "react";
import { MapPin, Truck } from "lucide-react";
import type { DeliverToPlace } from "@customer/api";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import { deliveryWindow, type Copy } from "./offer-list";

type DeliveryState = {
  place: DeliverToPlace | null;
  /** A new place was chosen and the page is being fetched again. */
  refreshing: boolean;
  openPicker: () => void;
  /** Cart lines, as store id → the copies of that store already in the cart. */
  cartCopiesByStore: Map<string, Set<string>>;
};

const DeliveryContext = createContext<DeliveryState | null>(null);

export const DeliveryProvider = DeliveryContext.Provider;

export function useDelivery(): DeliveryState {
  const state = useContext(DeliveryContext);
  if (!state) throw new Error("useDelivery outside DeliveryProvider");
  return state;
}

/**
 * How a copy gets to the customer, in one line wherever a copy is shown:
 * "₦1,500.00 delivery to Ikeja · 1–3 days", "Free delivery to Ikeja",
 * "Doesn't deliver to Ikeja", or a prompt to choose a place. A store's fee is per order,
 * so a copy from a store already in the cart ships with those books.
 */
export function DeliveryLine({
  copy,
  prompt = true,
  className,
}: {
  copy: Copy;
  /** With no place: ask for one. The buy box has the picker right there instead. */
  prompt?: boolean;
  className?: string;
}) {
  const { place, refreshing, openPicker, cartCopiesByStore } = useDelivery();
  const others = cartCopiesByStore.get(copy.store.id);
  const shipsWithCart = others != null && [...others].some((id) => id !== copy.offer.id);
  const base = cn(
    "flex items-start gap-1.5 text-sm transition-opacity",
    refreshing && "opacity-50",
    className,
  );

  if (shipsWithCart) {
    return (
      <p className={cn(base, "text-foreground")}>
        <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span>Ships with your other {copy.store.name} books</span>
      </p>
    );
  }

  if (!place) {
    if (!prompt) return null;
    return (
      <p className={cn(base, "text-muted-foreground")}>
        <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
        <button
          type="button"
          onClick={openPicker}
          className="text-left font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
        >
          Choose your area to see delivery
        </button>
      </p>
    );
  }

  const delivery = copy.reachable ? copy.store.delivery : null;
  if (!delivery) {
    return (
      <p className={cn(base, "text-muted-foreground")}>
        <Truck className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>Doesn&apos;t deliver to {place.lga}</span>
      </p>
    );
  }

  const days = deliveryWindow(delivery.minDays, delivery.maxDays);
  const fee =
    copy.deliveryKobo === 0
      ? `Free delivery to ${place.lga}`
      : `${formatPrice(delivery.feeAmount)} delivery to ${place.lga}`;
  return (
    <p className={cn(base, "text-foreground")}>
      <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span>
        {fee}
        {days ? <span className="text-muted-foreground"> · {days}</span> : null}
      </span>
    </p>
  );
}

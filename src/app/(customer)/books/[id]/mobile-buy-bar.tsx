"use client";

import { useEffect, useState, type RefObject } from "react";
import { formatPrice } from "@/lib/format-price";
import { AddToCart } from "./add-to-cart";
import type { Copy } from "./offer-list";

/** Set on <html> while the bar shows, so the storefront leaves room for it (storefront.css). */
const SHOWN_ATTRIBUTE = "data-buy-bar";

/**
 * On a phone, the best copy's price and Add to cart, fixed to the bottom of the screen
 * while neither the buy box nor the copies list is in view: scrolled up to the title, or
 * down past the list.
 */
export function MobileBuyBar({
  best,
  watch,
  workTitle,
  workCover,
}: {
  best: Copy | null;
  /** The buy box and the copies list. */
  watch: RefObject<HTMLElement | null>[];
  workTitle: string;
  workCover: string | null;
}) {
  const [inView, setInView] = useState<boolean | null>(null);

  useEffect(() => {
    const targets = watch.map((ref) => ref.current).filter((node) => node != null);
    if (targets.length === 0) return;
    const showing = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) showing.set(entry.target, entry.isIntersecting);
      setInView([...showing.values()].some(Boolean));
    });
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [watch]);

  const shown = best != null && inView === false;

  useEffect(() => {
    const root = document.documentElement;
    if (shown) root.setAttribute(SHOWN_ATTRIBUTE, "");
    else root.removeAttribute(SHOWN_ATTRIBUTE);
    return () => root.removeAttribute(SHOWN_ATTRIBUTE);
  }, [shown]);

  if (!shown || !best) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
      role="region"
      aria-label="Buy this book"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold leading-tight">
            {formatPrice(best.offer.price, best.offer.currency)}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {[best.offer.condition, best.store.name].filter(Boolean).join(" · ")}
          </p>
        </div>
        <AddToCart copy={best} workTitle={workTitle} workCover={workCover} compact />
      </div>
    </div>
  );
}

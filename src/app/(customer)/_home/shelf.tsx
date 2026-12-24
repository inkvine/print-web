"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** An item's width in a shelf: two and a bit to a phone screen. */
export const SHELF_ITEM = "w-[9.5rem] shrink-0 snap-start md:w-44";

/**
 * A titled row that scrolls sideways: swipe on a phone, arrows on a wide screen. `children`
 * are its `<li>` items (see SHELF_ITEM); this part only runs in the browser for the arrows.
 */
export function Shelf({
  id,
  title,
  meta,
  action,
  children,
  className,
}: {
  id: string;
  title: string;
  /** A line under the title, e.g. how many books. */
  meta?: string;
  /** After the arrows, e.g. "See all". */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  function page(direction: -1 | 1) {
    const el = track.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: still ? "auto" : "smooth" });
  }

  const arrow =
    "hidden size-9 items-center justify-center border border-border bg-card text-foreground transition-opacity hover:border-primary/50 disabled:pointer-events-none disabled:opacity-0 md:flex";

  return (
    <section aria-labelledby={`${id}-heading`} className={cn("py-8 md:py-10", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 id={`${id}-heading`} className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              {title}
            </h2>
            {meta ? <p className="mt-1 text-sm text-muted-foreground">{meta}</p> : null}
          </div>
          {/* The arrows first: hidden ones then leave their space by the title, not by "See all". */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              className={arrow}
              onClick={() => page(-1)}
              disabled={edges.start}
              aria-label={`Scroll ${title} back`}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              className={arrow}
              onClick={() => page(1)}
              disabled={edges.end}
              aria-label={`Scroll ${title} on`}
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
            {action ? <div className="ml-2">{action}</div> : null}
          </div>
        </div>
        <ul
          ref={track}
          onScroll={measure}
          className="storefront-shelf-track -mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6"
        >
          {children}
        </ul>
      </div>
    </section>
  );
}

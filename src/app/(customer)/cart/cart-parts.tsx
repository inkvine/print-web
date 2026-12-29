"use client";

/**
 * What the cart and checkout share, as drawn on the identity canvas (Cart & checkout): a
 * book as its page showed it, each store's books with its delivery fee, the summary sheet,
 * the buying promises stamped beside it, and a phone's buy bar.
 */
import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { Minus, Plus, Store, Truck } from "lucide-react";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { BUYER_PROTECTION } from "@/content/buyer-protection";
import { POLICY_PATHS } from "@/content/policies";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { StoreQuote } from "@customer/api";
import { setCartLineQuantity, type CartLine } from "@customer/cart";
import { STAMP_TILTS, Stamp, tintFor, wornCorners } from "../brand";
import { deliveryWindow } from "../books/[id]/offer-list";

/** A link in a sentence: ink, underlined. */
export const LINK =
  "font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2";

/** "4 books", "1 book". */
export function books(count: number): string {
  return `${count} ${count === 1 ? "book" : "books"}`;
}

/** A book's cover: its picture or a tint, with a pre-loved copy's corners worn. */
export function CartCover({
  line,
  className,
}: {
  line: CartLine;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "cover aspect-[2/3] shrink-0",
        line.used && ["cover-worn", wornCorners(line.storeInventoryId)],
        !line.image && tintFor(line.title),
        className,
      )}
    >
      {line.image ? (
        <img src={line.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <BookCoverFallback />
      )}
    </div>
  );
}

/** A copy's grade: stamped on a pre-loved copy, printed on a new one. */
export function CartGrade({ line, tilt }: { line: CartLine; tilt?: number }) {
  if (!line.condition) return null;
  return line.condition === "New" ? (
    <span className="badge-new">New</span>
  ) : (
    <Stamp tilt={tilt}>{line.condition}</Stamp>
  );
}

/** "Paperback · 2nd edition". A cart saved before grades were kept has only its old label. */
export function editionOf(line: CartLine): string | null {
  return line.edition ?? (line.condition ? null : line.configLabel || null);
}

/** What the line comes to: pencilled in for a pre-loved copy, printed for a new one, with
 *  the price of one when there are several. */
export function CartLinePrice({
  line,
  size = "md",
}: {
  line: CartLine;
  size?: "md" | "sm";
}) {
  const amount = formatPrice(line.unitPrice * line.quantity);
  return (
    <div className="flex flex-col items-end gap-1 text-right">
      {line.used ? (
        <p
          className={cn(
            "pencil leading-none",
            size === "md" ? "text-[26px]" : "text-[22px]",
          )}
        >
          {amount}
        </p>
      ) : (
        <p
          className={cn(
            "whitespace-nowrap font-bold leading-none tabular-nums",
            size === "md" ? "text-lg" : "text-base",
          )}
        >
          {amount}
        </p>
      )}
      {line.quantity > 1 ? (
        <p className="whitespace-nowrap text-[13px] text-muted-foreground">
          {formatPrice(line.unitPrice)} each
        </p>
      ) : null}
    </div>
  );
}

/** How many: a stepper up to what was in stock, or "1 copy" when there was only one, as
 *  with most pre-loved copies. */
export function CartQuantity({ line }: { line: CartLine }) {
  if (line.stock === 1) {
    return (
      <p className="text-sm text-muted-foreground">
        {line.quantity} {line.quantity === 1 ? "copy" : "copies"}
      </p>
    );
  }
  const atMost = line.stock ?? Infinity;
  return (
    <div
      className="field worn-chip inline-flex items-center"
      role="group"
      aria-label={`How many of ${line.title}`}
    >
      <button
        type="button"
        className="flex h-10 w-9 items-center justify-center disabled:opacity-40"
        onClick={() =>
          setCartLineQuantity(line.storeInventoryId, line.quantity - 1)
        }
        disabled={line.quantity <= 1}
        aria-label="One fewer"
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <output
        className="w-6 text-center text-sm tabular-nums"
        aria-live="polite"
      >
        {line.quantity}
      </output>
      <button
        type="button"
        className="flex h-10 w-9 items-center justify-center disabled:opacity-40"
        onClick={() =>
          setCartLineQuantity(line.storeInventoryId, line.quantity + 1)
        }
        disabled={line.quantity >= atMost}
        aria-label="One more"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}

/** The store a group of books comes from: its logo and name, linked to its page. */
export function StoreHead({
  storeId,
  name,
  logo,
  from = false,
}: {
  storeId: string;
  name: string;
  logo?: string | null;
  /** "From [store]", where the books are listed under it. */
  from?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 text-[15px]">
      {logo ? (
        <img
          src={logo}
          alt=""
          className="size-[26px] shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="tint-slate flex size-[26px] shrink-0 items-center justify-center rounded-full text-muted-foreground">
          <Store className="size-3.5" aria-hidden />
        </span>
      )}
      <p className="min-w-0">
        {from ? <span className="text-muted-foreground">From </span> : null}
        {storeId ? (
          <Link
            href={`/stores/${storeId}`}
            className="font-bold text-foreground underline-offset-4 hover:underline"
          >
            {name}
          </Link>
        ) : (
          <span className="font-bold">{name}</span>
        )}
      </p>
    </div>
  );
}

/** "₦1,500.00 delivery to Ikeja · 1–3 days", as the book pages put it, and with several books
 *  that one fee covers them. */
export function StoreDelivery({
  quote,
  lga,
  count,
}: {
  quote: StoreQuote;
  /** Where to, when it's a place rather than the address above. */
  lga?: string | null;
  /** The store's books: with two or more, says the one fee covers them all. */
  count?: number;
}) {
  const fee = Number(quote.deliveryFeeAmount);
  const days = deliveryWindow(quote.estimatedDaysMin, quote.estimatedDaysMax);
  return (
    <p className="flex items-start gap-1.5 text-sm leading-snug">
      <Truck
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <span>
        {fee === 0 ? "Free delivery" : `${formatPrice(fee)} delivery`}
        {lga ? ` to ${lga}` : ""}
        {days ? <span className="text-muted-foreground"> · {days}</span> : null}
        {count != null && count > 1 ? (
          <span className="block text-muted-foreground">
            One fee for {count === 2 ? "both" : `all ${count}`} books from this
            store.
          </span>
        ) : null}
      </span>
    </p>
  );
}

/** The summary beside the books: the sums, the page's one buy button, and what's next. */
export function SummarySheet({ children }: { children: ReactNode }) {
  return (
    <aside
      className="sheet sheet-2 flex flex-col gap-4 px-5 pb-2 pt-[18px] sm:px-[22px] lg:sticky lg:top-24"
      aria-labelledby="summary-heading"
    >
      <div className="typed-label rule-double pb-2">
        <h2 id="summary-heading" className="text-foreground">
          Summary
        </h2>
      </div>
      {children}
    </aside>
  );
}

export function SummaryRow({
  label,
  value,
}: {
  label: ReactNode;
  value: ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4 text-[15px]">
      <dt>{label}</dt>
      <dd className="text-right font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export function SummaryTotal({
  label = "Total",
  value,
}: {
  label?: string;
  value: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-[var(--rule)] pt-3">
      <dt className="text-[17px] font-bold">{label}</dt>
      <dd className="text-2xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

const PROMISES = {
  onArrival: { stamp: "On arrival", text: BUYER_PROTECTION.paidOnArrival },
  sevenDays: { stamp: "7 days", text: BUYER_PROTECTION.sentInSevenDays },
  untilShipped: { stamp: "Until shipped", text: BUYER_PROTECTION.cancelFree },
} as const;

/** The buying promises that matter at this step, stamped, and where they're set out. */
export function Promises({ points }: { points: (keyof typeof PROMISES)[] }) {
  return (
    <div>
      <dl>
        {points.map((point, index) => (
          <div
            key={point}
            className="rule-dashed grid grid-cols-[8.75rem_minmax(0,1fr)] items-center gap-3 py-2.5"
          >
            <Stamp
              as="dt"
              size="fact"
              tilt={STAMP_TILTS[index]}
              className="justify-self-start"
            >
              {PROMISES[point].stamp}
            </Stamp>
            <dd className="text-sm leading-snug">{PROMISES[point].text}</dd>
          </div>
        ))}
      </dl>
      <p className="py-3 text-sm">
        <Link href={POLICY_PATHS.howItWorks} className={LINK}>
          How buying works
        </Link>
      </p>
    </div>
  );
}

/** Set on <html> while the bar shows, so the storefront leaves room for it (storefront.css). */
const SHOWN_ATTRIBUTE = "data-buy-bar";

/** On a phone, the total and the page's one buy button, fixed to the bottom of the screen. */
export function PhoneBuyBar({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute(SHOWN_ATTRIBUTE, "");
    return () => root.removeAttribute(SHOWN_ATTRIBUTE);
  }, []);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-double border-[var(--rule)] bg-card/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(47,50,71,0.08)] backdrop-blur md:hidden"
      role="region"
      aria-label={label}
    >
      {children}
    </div>
  );
}

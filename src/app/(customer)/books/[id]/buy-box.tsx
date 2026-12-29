"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { DeliverToPlace } from "@customer/api";
import { BRAND } from "@/lib/business";
import { formatPrice } from "@/lib/format-price";
import { AddToCart } from "./add-to-cart";
import { ConditionBadge } from "./condition-badge";
import { CopyPrice } from "./copy-price";
import { DeliverToPicker } from "./deliver-to-picker";
import { DeliveryLine } from "./delivery";
import { editionLine, stockNote, type Copy, type PriceFloor } from "./offer-list";
import type { ConditionGroup } from "@/lib/condition";

/**
 * Beside the book: the lowest-priced copy that can reach the customer, ready to add to the
 * cart, with where it's delivered to and shortcuts to the new and used copies.
 */
export function BuyBox({
  best,
  copyCount,
  hasCopies,
  place,
  storeName,
  storeMissing,
  floors,
  onShortcut,
  picker,
  workTitle,
  workCover,
  workLanguage,
}: {
  best: Copy | null;
  /** The copies `best` was chosen from; "Lowest price" only means something with two or more. */
  copyCount: number;
  hasCopies: boolean;
  place: DeliverToPlace | null;
  /** The buy box is limited to this store's copies (a link from its page). */
  storeName: string | null;
  /** A link named a store that has no copies here. */
  storeMissing: boolean;
  floors: Record<ConditionGroup, PriceFloor | null>;
  onShortcut: (group: ConditionGroup) => void;
  picker: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (place: { state: string; lga: string }) => void;
    saving: boolean;
  };
  workTitle: string;
  workCover: string | null;
  workLanguage?: string | null;
}) {
  if (!hasCopies) {
    return (
      <div className="sheet px-6 py-[22px]">
        <p className="font-display text-lg font-bold">No copies for sale right now</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Stores add books every day. Check back soon.
        </p>
        <Link
          href="/books"
          className="mt-3 inline-block text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
        >
          Browse books
        </Link>
      </div>
    );
  }

  const left = best ? stockNote(best) : null;
  const edition = best ? editionLine(best, workLanguage) : null;
  const shortcuts = (["NEW", "USED"] as const).flatMap((group) => {
    const floor = floors[group];
    return floor ? [{ group, floor }] : [];
  });

  return (
    <div className="sheet flex flex-col gap-3 px-6 py-[22px]">
      {storeMissing ? (
        <p className="text-[13px] text-muted-foreground">
          That store has no copies right now. Showing all stores.
        </p>
      ) : null}

      {best ? (
        <>
          {copyCount > 1 ? (
            <p className="typed-label typed-small">
              {storeName ? `Lowest price from ${storeName}` : "Lowest price"}
            </p>
          ) : null}
          <CopyPrice copy={best} size="lg" />
          <ConditionBadge condition={best.offer.condition} />
          {edition ? <p className="font-typed text-[13px]">{edition}</p> : null}
          <p className="text-sm text-muted-foreground">
            Sold by{" "}
            <Link
              href={`/stores/${best.store.id}`}
              className="font-bold text-foreground underline-offset-4 hover:underline"
            >
              {best.store.name}
            </Link>
          </p>
          <DeliveryLine copy={best} prompt={false} />
          {left ? <p className="text-[13px] text-muted-foreground">{left}</p> : null}
          <AddToCart copy={best} workTitle={workTitle} workCover={workCover} large buy />
        </>
      ) : place ? (
        <div>
          <p className="font-display text-lg font-bold">No store delivers to {place.lga} yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another area, or see every copy below.
          </p>
        </div>
      ) : null}

      <DeliverToPicker place={place} {...picker} />

      {shortcuts.length > 0 ? (
        <p className="border-t border-dashed border-[var(--rule-soft)] pt-3 text-sm">
          {shortcuts.map(({ group, floor }, index) => (
            <span key={group}>
              {index > 0 ? <span className="text-muted-foreground"> · </span> : null}
              <button
                type="button"
                onClick={() => onShortcut(group)}
                className="font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
              >
                {group === "NEW" ? "New" : "Used"} from {formatPrice(floor.fromKobo / 100)} (
                {floor.count})
              </button>
            </span>
          ))}
        </p>
      ) : null}

      <p className="flex items-start gap-1.5 text-[13px] leading-snug text-muted-foreground">
        <ShieldCheck className="mt-px size-4 shrink-0 text-[var(--sage-ink)]" aria-hidden />
        <span>
          Every store on {BRAND} is verified.{" "}
          <Link
            href="/how-it-works"
            className="underline underline-offset-2 hover:text-foreground"
          >
            How buying works
          </Link>
        </span>
      </p>
    </div>
  );
}

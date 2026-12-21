"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { firstImage } from "@/lib/cover";
import { formatPrice } from "@/lib/format-price";
import { AddToCart } from "./add-to-cart";
import { ConditionBadge } from "./condition-badge";
import { DeliveryLine } from "./delivery";
import { OfferPhotos } from "./offer-photos";
import { editionLine, stockNote, type Copy } from "./offer-list";

// A fixed zone, so the server and the browser agree on the month.
const SINCE = new Intl.DateTimeFormat("en-NG", {
  month: "short",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

/** "Since Mar 2025". */
export function storeSince(memberSince?: string | null): string | null {
  if (!memberSince) return null;
  const date = new Date(memberSince);
  return Number.isNaN(date.getTime()) ? null : `Since ${SINCE.format(date)}`;
}

export function ordersCompletedLabel(count: number): string | null {
  if (count <= 0) return null;
  return `${count.toLocaleString("en-NG")} ${count === 1 ? "order" : "orders"} completed`;
}

/** One copy for sale: what it is, what state it's in, who sells it, and what it costs to
 *  get it here. */
export function OfferCard({
  copy,
  workTitle,
  workCover,
  workLanguage,
}: {
  copy: Copy;
  workTitle: string;
  workCover: string | null;
  workLanguage?: string | null;
}) {
  const { offer, store, publication } = copy;
  const cover = firstImage(publication.images) || workCover;
  const label = `${publication.title || workTitle}, ${offer.condition ?? "copy"} from ${store.name}`;
  const edition = editionLine(copy, workLanguage);
  const left = stockNote(copy);

  return (
    <li className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 border border-border bg-card p-4 sm:grid-cols-[88px_minmax(0,1fr)_16rem] sm:p-5">
      <div className="row-span-2 sm:row-span-1">
        {offer.photos.length > 0 ? (
          <OfferPhotos photos={offer.photos} label={label} />
        ) : (
          <div className="book-cover aspect-[2/3] overflow-hidden bg-muted">
            {cover ? (
              <img src={cover} alt="" className="h-full w-full object-cover" />
            ) : (
              <BookCoverFallback />
            )}
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-2">
        <ConditionBadge condition={offer.condition} />
        {edition ? <p className="text-sm font-medium">{edition}</p> : null}
        {offer.notes ? <StoreNotes notes={offer.notes} /> : null}
        <StoreLine copy={copy} />
        <EditionDetails copy={copy} />
      </div>

      <div className="col-span-2 space-y-2 border-t border-border pt-3 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
        <p className="font-display text-xl font-bold">{formatPrice(offer.price, offer.currency)}</p>
        <DeliveryLine copy={copy} />
        {left ? <p className="text-xs font-medium text-destructive">{left}</p> : null}
        <AddToCart copy={copy} workTitle={workTitle} workCover={workCover} />
      </div>
    </li>
  );
}

function StoreNotes({ notes }: { notes: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (node && !open) setClamped(node.scrollHeight > node.clientHeight + 1);
  }, [notes, open]);

  return (
    <div className="text-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        Store&apos;s notes
      </p>
      <p
        ref={ref}
        className={open ? "whitespace-pre-line" : "line-clamp-3 whitespace-pre-line"}
      >
        {notes}
      </p>
      {clamped || open ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="text-xs font-medium text-accent underline underline-offset-2"
          aria-expanded={open}
        >
          {open ? "Less" : "More"}
        </button>
      ) : null}
    </div>
  );
}

export function StoreLine({ copy }: { copy: Copy }) {
  const { store } = copy;
  const facts = [storeSince(store.memberSince), ordersCompletedLabel(store.ordersCompleted)].filter(
    Boolean,
  );
  return (
    <div className="flex items-center gap-2 text-sm">
      {store.logo ? (
        <img src={store.logo} alt="" className="size-6 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Store className="size-3.5" aria-hidden />
        </span>
      )}
      <span className="min-w-0">
        <Link href={`/stores/${store.id}`} className="font-medium hover:text-accent hover:underline">
          {store.name}
        </Link>
        {facts.length > 0 ? (
          <span className="text-muted-foreground"> · {facts.join(" · ")}</span>
        ) : null}
      </span>
    </div>
  );
}

function EditionDetails({ copy }: { copy: Copy }) {
  const edition = copy.publication;
  const publisher =
    edition.publisher && edition.imprint
      ? `${edition.imprint} (${edition.publisher})`
      : (edition.publisher ?? edition.imprint);
  const rows = [
    ["ISBN", edition.isbn13],
    ["Publisher", publisher],
    ["Published", edition.publishedDate],
    ["Pages", edition.pageCount != null ? String(edition.pageCount) : null],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  if (rows.length === 0) return null;

  return (
    <details className="group text-sm">
      <summary className="cursor-pointer list-none text-xs font-medium text-accent underline underline-offset-2 [&::-webkit-details-marker]:hidden">
        Edition details
      </summary>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-muted-foreground">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

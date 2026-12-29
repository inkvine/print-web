"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { firstImage } from "@/lib/cover";
import { cn } from "@/lib/utils";
import { INK, sheetShape, tintFor, wornCorners } from "../../brand";
import { AddToCart } from "./add-to-cart";
import { ConditionBadge } from "./condition-badge";
import { CopyPrice } from "./copy-price";
import { DeliveryLine } from "./delivery";
import { OfferPhotos } from "./offer-photos";
import { ordersCompletedLabel, storeSince } from "../../stores/store-facts";
import { editionLine, stockNote, type Copy } from "./offer-list";

/** One copy for sale: what it is, what state it's in, who sells it, and what it costs to
 *  get it here. A pre-loved copy shows its wear: a stained sheet, a stamped grade, and its
 *  price and the store's note in pencil. */
export function OfferCard({
  copy,
  tilt,
  workTitle,
  workCover,
  workLanguage,
}: {
  copy: Copy;
  /** Its grade stamp's turn, so neighbouring stamps lean differently. */
  tilt?: number;
  workTitle: string;
  workCover: string | null;
  workLanguage?: string | null;
}) {
  const { offer, store, publication } = copy;
  const cover = firstImage(publication.images) || workCover;
  const label = `${publication.title || workTitle}, ${offer.condition ?? "copy"} from ${store.name}`;
  const edition = editionLine(copy, workLanguage);
  const left = stockNote(copy);
  const used = copy.group === "USED";

  return (
    <li
      className={cn(
        "grid grid-cols-[72px_minmax(0,1fr)] gap-x-4 gap-y-4 px-4 py-4 sm:grid-cols-[88px_minmax(0,1fr)_16rem] sm:gap-x-6 sm:px-[22px] sm:py-5",
        used ? ["sheet", sheetShape(offer.id)] : "sheet-clean",
      )}
    >
      <div className="row-span-2 sm:row-span-1">
        {offer.photos.length > 0 ? (
          <OfferPhotos photos={offer.photos} label={label} worn={used ? wornCorners(offer.id) : null} />
        ) : (
          <div
            className={cn(
              "cover aspect-[2/3]",
              used && ["cover-worn", wornCorners(offer.id)],
              !cover && tintFor(workTitle),
            )}
          >
            {cover ? (
              <img src={cover} alt="" className="h-full w-full object-cover" />
            ) : (
              <BookCoverFallback />
            )}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <ConditionBadge condition={offer.condition} tilt={tilt} />
        {edition ? <p className="font-typed text-[13px]">{edition}</p> : null}
        {offer.notes ? <StoreNotes notes={offer.notes} pencil={used} /> : null}
        <StoreLine copy={copy} />
        <EditionDetails copy={copy} />
      </div>

      <div className="col-span-2 flex flex-col gap-2.5 border-t border-dashed border-[var(--rule-soft)] pt-4 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-[22px] sm:pt-0">
        <CopyPrice copy={copy} size="md" />
        <DeliveryLine copy={copy} />
        {left ? <p className="text-[13px] text-muted-foreground">{left}</p> : null}
        <AddToCart copy={copy} workTitle={workTitle} workCover={workCover} />
      </div>
    </li>
  );
}

/** A pencil bracket beside the store's note on a pre-loved copy. */
function NoteBracket() {
  return (
    <svg
      aria-hidden
      width="18"
      viewBox="0 0 18 60"
      preserveAspectRatio="none"
      className="h-full min-h-12"
    >
      <path
        d="M15 2 C8 2 9 8 9 16 C9 24 9 28 3 30 C9 32 9 36 9 44 C9 52 8 58 15 58"
        fill="none"
        stroke={INK.pencil}
        strokeWidth={1.6}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function StoreNotes({ notes, pencil }: { notes: string; pencil: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (node && !open) setClamped(node.scrollHeight > node.clientHeight + 1);
  }, [notes, open]);

  const body = (
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="typed-caption">Store&apos;s note</p>
      <p
        ref={ref}
        className={cn(
          "whitespace-pre-line",
          pencil ? "pencil text-[19px] leading-[1.3]" : "text-sm",
          !open && "line-clamp-3",
        )}
      >
        {notes}
      </p>
      {clamped || open ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="self-start text-[13px] font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
          aria-expanded={open}
        >
          {open ? "Less" : "More"}
        </button>
      ) : null}
    </div>
  );

  return pencil ? (
    <div className="my-0.5 grid grid-cols-[18px_minmax(0,1fr)] gap-2">
      <NoteBracket />
      {body}
    </div>
  ) : (
    body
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
        <img src={store.logo} alt="" className="size-[22px] shrink-0 rounded-full object-cover" />
      ) : (
        <span className="tint-slate flex size-[22px] shrink-0 items-center justify-center rounded-full text-muted-foreground">
          <Store className="size-3" aria-hidden />
        </span>
      )}
      <span className="min-w-0">
        <Link
          href={`/stores/${store.id}`}
          className="font-bold text-foreground underline-offset-4 hover:underline"
        >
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
    <details className="text-[13px]">
      <summary className="w-fit cursor-pointer font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2">
        Edition details
      </summary>
      <table className="mt-1.5 border-collapse tabular-nums">
        <tbody>
          {rows.map(([term, value]) => (
            <tr key={term}>
              <th
                scope="row"
                className="rule-dashed py-[5px] pr-4 text-left font-semibold text-muted-foreground"
              >
                {term}
              </th>
              <td className={cn("rule-dashed py-[5px]", term === "ISBN" && "font-typed")}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

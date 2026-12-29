import Link from "next/link";
import type { CSSProperties } from "react";
import type { ShelfWork } from "@customer/api";
import { firstImage } from "@/lib/cover";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import { genreDot, pageBlock, wornCorners } from "../brand";

function copiesLine(book: ShelfWork): string {
  const copies = `${book.copies} ${book.copies === 1 ? "copy" : "copies"}`;
  const hasNew = book.conditions.includes("NEW");
  const hasUsed = book.conditions.includes("USED");
  const condition = hasNew && hasUsed ? "New & used" : hasNew ? "New" : hasUsed ? "Used" : null;
  return condition ? `${copies} · ${condition}` : copies;
}

/**
 * A book for sale, standing on a shelf: its cover faces out, its page block shows on the
 * right (as thick as its page count), and it stands on a ledge that runs on into its
 * neighbours'. Under the ledge, as a shelf label: genre, title, author and the lowest price
 * the filters allow. The whole card is one link.
 *
 * A book with only pre-loved copies wears it: yellowed pages, a stained cover, uneven
 * corners and a pencilled price. One with no cover picture is a cloth hardback with its
 * title stamped on.
 */
export function BookCard({
  book,
  eager = false,
  level = "h2",
  className,
}: {
  book: ShelfWork;
  /** Above the fold: load the cover at once. */
  eager?: boolean;
  /** The title's heading: h3 under a section's own heading. */
  level?: "h2" | "h3";
  className?: string;
}) {
  const Title = level;
  const cover = firstImage(book.images);
  const author =
    book.authors.find((contributor) => contributor.role.toUpperCase() === "AUTHOR")?.name ??
    book.authors[0]?.name;
  const genre = book.genres?.[0]?.name;
  const preLoved = book.conditions.includes("USED") && !book.conditions.includes("NEW");
  const from = book.copies > 1 ? "from " : "";
  const price = formatPrice(book.price);

  return (
    <article className={cn("group", className)}>
      <Link href={`/books/${book.id}`} className="flex flex-col gap-2 text-foreground">
        <div
          aria-hidden
          className={cn("book", preLoved && "book-worn")}
          style={{ "--pages": `${pageBlock(book.pages)}px` } as CSSProperties}
        >
          <span className="book-shadow" />
          <div className={cn("book-face", preLoved && wornCorners(book.id), !cover && "book-cloth")}>
            {cover ? (
              <img
                src={cover}
                alt=""
                loading={eager ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <span className="line-clamp-4 text-sm font-bold leading-snug tracking-[0.02em]">
                  {book.title}
                </span>
                {author ? (
                  <span className="line-clamp-2 text-[11px] font-semibold uppercase tracking-[0.06em] opacity-85">
                    {author}
                  </span>
                ) : null}
              </>
            )}
          </div>
          <span className="book-pages" />
          {genre ? <span className="book-dot" style={{ backgroundColor: genreDot(genre) }} /> : null}
        </div>
        <div aria-hidden className="book-ledge" />
        <div className="flex flex-col gap-0.5 px-0.5 pt-2.5">
          {genre ? <span className="typed-caption truncate">{genre}</span> : null}
          <Title className="line-clamp-2 text-[15px] font-bold leading-[1.35] underline-offset-4 group-hover:underline">
            {book.title}
          </Title>
          {author ? <p className="truncate text-[13px] text-muted-foreground">{author}</p> : null}
        </div>
        <div className="flex flex-col gap-0.5 px-0.5">
          {preLoved ? (
            <p className="pencil text-[21px] leading-[1.1]">
              {from}
              {price}
            </p>
          ) : (
            <p className="text-[15px]">
              {from ? <span className="text-muted-foreground">{from}</span> : null}
              <strong className="tabular-nums">{price}</strong>
            </p>
          )}
          <p className="typed-caption">{copiesLine(book)}</p>
        </div>
      </Link>
    </article>
  );
}

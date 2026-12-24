import Link from "next/link";
import type { ShelfWork } from "@customer/api";
import { firstImage } from "@/lib/cover";
import { formatPrice } from "@/lib/format-price";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { cn } from "@/lib/utils";

function copiesLine(book: ShelfWork): string {
  const copies = `${book.copies} ${book.copies === 1 ? "copy" : "copies"}`;
  const hasNew = book.conditions.includes("NEW");
  const hasUsed = book.conditions.includes("USED");
  const condition = hasNew && hasUsed ? "New & used" : hasNew ? "New" : hasUsed ? "Used" : null;
  return condition ? `${copies} · ${condition}` : copies;
}

/** A book for sale: cover, title, author and the lowest price the filters allow. The whole
 *  card is one link. */
export function BookCard({
  book,
  animationDelay,
  eager = false,
  level = "h2",
  className,
}: {
  book: ShelfWork;
  animationDelay?: number;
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
  return (
    <article
      className={cn("storefront-fade group", className)}
      style={animationDelay != null ? { animationDelay: `${animationDelay}ms` } : undefined}
    >
      <Link href={`/books/${book.id}`} className="block">
        <div className="book-cover aspect-[2/3] overflow-hidden bg-muted" aria-hidden>
          {cover ? (
            <img
              src={cover}
              alt=""
              loading={eager ? "eager" : "lazy"}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <BookCoverFallback />
          )}
        </div>
        <Title className="font-display mt-3 line-clamp-2 text-[0.95rem] font-bold leading-snug transition-colors group-hover:text-accent">
          {book.title}
        </Title>
        {author ? <p className="mt-0.5 truncate text-sm text-muted-foreground">{author}</p> : null}
        <p className="mt-2 text-sm">
          {book.copies > 1 ? <span className="text-muted-foreground">from </span> : null}
          <span className="font-semibold">{formatPrice(book.price)}</span>
        </p>
        <p className="text-xs text-muted-foreground">{copiesLine(book)}</p>
      </Link>
    </article>
  );
}

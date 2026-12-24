import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GenreFacet } from "@customer/api";
import { cn } from "@/lib/utils";
import { variantForLabel } from "../books/book-genre-tag";

const MAX_TILES = 8;

/** The biggest genres as tiles, each in its tag colour. */
export function GenreTiles({ genres }: { genres: GenreFacet[] }) {
  return (
    <section aria-labelledby="genres-heading" className="storefront-band-warm py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 id="genres-heading" className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            Browse by genre
          </h2>
          <Link
            href="/books"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            All books
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {genres.slice(0, MAX_TILES).map((genre) => (
            <li key={genre.id}>
              <Link
                href={`/books?genre=${genre.id}`}
                className={cn(
                  variantForLabel(genre.name),
                  "genre-tile flex min-h-24 flex-col justify-between gap-3 p-4 text-[var(--accent-foreground)] md:min-h-28",
                )}
              >
                <span className="font-display text-lg font-bold leading-tight md:text-xl">{genre.name}</span>
                <span className="text-sm opacity-85">
                  {genre.count.toLocaleString("en-NG")} {genre.count === 1 ? "book" : "books"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import type { GenreFacet } from "@customer/api";
import { cn } from "@/lib/utils";
import { tintFor, wornCorners } from "../brand";

/** One row on a wide screen. */
const MAX_TILES = 6;

/** The biggest genres as tiles, each on its tint. */
export function GenreTiles({ genres }: { genres: GenreFacet[] }) {
  return (
    <section aria-labelledby="genres-heading">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6">
        <h2 id="genres-heading" className="font-display text-2xl font-bold md:text-[28px]">
          Browse by genre
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {genres.slice(0, MAX_TILES).map((genre) => (
            <li key={genre.id}>
              <Link
                href={`/books?genre=${genre.id}`}
                className={cn(
                  "genre-tile flex min-h-[88px] items-end px-[18px] py-4 text-lg font-bold leading-tight text-foreground",
                  tintFor(genre.name),
                  wornCorners(genre.id),
                )}
              >
                {genre.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

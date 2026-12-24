import Link from "next/link";
import type { GenreFacet, ShelfWork } from "@customer/api";
import { firstImage } from "@/lib/cover";
import { cn } from "@/lib/utils";
import { CatalogSearchForm } from "../books/catalog-search-form";

const MAX_COVERS = 5;
const MIN_COVERS = 3;
const MAX_GENRES = 6;

/** The fan, front cover first: across, down and turned. */
const FAN = [
  { x: 0, y: 0, turn: 0, z: 5 },
  { x: -68, y: 10, turn: -7, z: 4 },
  { x: 68, y: 10, turn: 7, z: 4 },
  { x: -128, y: 30, turn: -13, z: 3 },
  { x: 128, y: 30, turn: 13, z: 3 },
];

type Cover = { id: string; title: string; src: string };

/** The newest books that have a cover; none when there are too few to fan out. */
export function heroCovers(books: ShelfWork[]): Cover[] {
  const covers = books
    .map((book) => ({ id: book.id, title: book.title, src: firstImage(book.images) }))
    .filter((cover): cover is Cover => cover.src != null)
    .slice(0, MAX_COVERS);
  return covers.length >= MIN_COVERS ? covers : [];
}

function CoverFan({ covers }: { covers: Cover[] }) {
  return (
    <div className="relative hidden h-[19rem] md:block lg:h-[21rem]" aria-label="Just listed" role="group">
      {covers.map((cover, index) => {
        const place = FAN[index]!;
        return (
          <Link
            key={cover.id}
            href={`/books/${cover.id}`}
            aria-label={cover.title}
            className="hero-fan-cover absolute left-1/2 top-1/2 w-32 lg:w-36"
            style={{
              zIndex: place.z,
              transform: `translate(-50%, -50%) translate(${place.x}px, ${place.y}px) rotate(${place.turn}deg)`,
            }}
          >
            <img
              src={cover.src}
              alt=""
              className="aspect-[2/3] w-full object-cover shadow-[0_14px_30px_rgba(0,0,0,0.35)] ring-1 ring-black/15"
            />
          </Link>
        );
      })}
    </div>
  );
}

/**
 * What the site is, a search, and the way in: how many books, the biggest genres, and the
 * newest covers fanned out (a row on a phone).
 */
export function HomeHero({
  covers,
  total,
  genres,
}: {
  covers: Cover[];
  /** Books for sale; nothing is said when it's 0 or unknown. */
  total: number;
  genres: GenreFacet[];
}) {
  return (
    <section className="storefront-hero-accent border-b border-[color-mix(in_srgb,var(--foreground)_18%,transparent)]">
      <div
        className={cn(
          "mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:py-16",
          covers.length > 0 && "md:grid-cols-[minmax(0,1fr)_20rem] lg:grid-cols-[minmax(0,1fr)_24rem]",
        )}
      >
        <div>
          <p className="storefront-rise storefront-hero-label text-sm font-semibold uppercase tracking-[0.2em]">
            Independent sellers
          </p>
          <h1 className="storefront-rise storefront-rise-delay-1 font-display mt-4 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight md:text-5xl">
            Books from independent sellers across Nigeria
          </h1>
          <p className="storefront-rise storefront-rise-delay-2 storefront-hero-muted mt-4 max-w-xl text-base leading-relaxed md:text-lg">
            New and second-hand books.
          </p>

          <div className="storefront-rise storefront-rise-delay-3 mt-7 max-w-xl">
            <CatalogSearchForm size="hero" />
            {total > 0 ? (
              <p className="storefront-hero-muted mt-3 text-sm">
                {total.toLocaleString("en-NG")} {total === 1 ? "book" : "books"} for sale ·{" "}
                <Link href="/books" className="font-semibold text-[var(--accent-bold-foreground)] underline-offset-4 hover:underline">
                  Browse all
                </Link>
              </p>
            ) : null}
          </div>

          {genres.length > 0 ? (
            <ul className="storefront-rise storefront-rise-delay-3 mt-6 flex flex-wrap gap-2" aria-label="Popular genres">
              {genres.slice(0, MAX_GENRES).map((genre) => (
                <li key={genre.id}>
                  <Link
                    href={`/books?genre=${genre.id}`}
                    className="inline-flex border border-[color-mix(in_srgb,var(--accent-bold-foreground)_40%,transparent)] px-3 py-1 text-sm transition-colors hover:bg-[color-mix(in_srgb,var(--accent-bold-foreground)_12%,transparent)]"
                  >
                    {genre.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {covers.length > 0 ? (
            <ul
              className="storefront-shelf-track -mx-4 mt-8 flex gap-3 overflow-x-auto px-4 pb-4 md:hidden"
              aria-label="Just listed"
            >
              {covers.map((cover) => (
                <li key={cover.id} className="w-20 shrink-0">
                  <Link href={`/books/${cover.id}`} aria-label={cover.title} className="block">
                    <img
                      src={cover.src}
                      alt=""
                      className="aspect-[2/3] w-full object-cover shadow-[0_8px_18px_rgba(0,0,0,0.3)] ring-1 ring-black/15"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {covers.length > 0 ? <CoverFan covers={covers} /> : null}
      </div>
    </section>
  );
}

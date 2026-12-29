import type { CatalogWork, CatalogWorkAuthor } from "@customer/api";
import { languageName } from "@/lib/language";
import { BookGenreTag } from "../book-genre-tag";
import { catalogWorkLines } from "../catalog-lines";
import { ReadMore } from "./read-more";

/** "Translator" for TRANSLATOR; nothing for an author, who needs no label. */
function roleLabel(role?: string | null): string | null {
  if (!role || role.toUpperCase() === "AUTHOR") return null;
  const words = role.toLowerCase().replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function Contributors({ authors }: { authors: CatalogWorkAuthor[] }) {
  const named = authors.filter((author) => author.name);
  if (named.length === 0) return null;
  return (
    <p className="mt-3.5 text-[17px]">
      by{" "}
      {named.map((author, index) => {
        const role = roleLabel(author.role);
        return (
          <span key={`${author.id ?? author.name}-${index}`}>
            {index > 0 ? ", " : null}
            <strong className="font-bold">{author.name}</strong>
            {role ? <span className="text-sm text-muted-foreground"> ({role})</span> : null}
          </span>
        );
      })}
    </p>
  );
}

/** Title, contributors, series and genres: above the buy box on a phone. */
export function BookHeading({ work }: { work: CatalogWork }) {
  const lines = catalogWorkLines(work);
  const genres = work.genres ?? [];
  return (
    <div className="book-page-head">
      <h1 className="ink text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
        {work.title.displayTitle}
      </h1>
      <Contributors authors={work.authors ?? []} />
      {lines.map((line) => (
        <p key={line} className="mt-1 text-sm text-muted-foreground">
          {line}
        </p>
      ))}
      {genres.length > 0 ? (
        <div className="mt-3.5 flex flex-wrap gap-2">
          {genres.map((genre) => (
            <BookGenreTag key={genre.id} label={genre.name} href={`/books?genre=${genre.id}`} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** How many copies are for sale, new and pre-loved. */
export type ShelfCount = { newCopies: number; usedCopies: number };

/** The pencilled note on what's on the shelf; nothing when every copy is new. */
function shelfNote({ newCopies, usedCopies }: ShelfCount): string | null {
  if (usedCopies === 0) return null;
  const total = newCopies + usedCopies;
  const copies = `${total} ${total === 1 ? "copy" : "copies"} on the shelf`;
  if (newCopies === 0) {
    return usedCopies === 1 ? `${copies}, with a past life` : `${copies}, each with a past life`;
  }
  return `${copies}: ${newCopies} new, ${usedCopies} with a past life`;
}

/** The description, the facts every edition shares, and what's on the shelf: below the
 *  buy box on a phone. */
export function BookAbout({ work, shelf }: { work: CatalogWork; shelf: ShelfCount | null }) {
  const facts = [
    work.language ? (["Language", languageName(work.language)] as const) : null,
    work.publishedYear ? (["First published", String(work.publishedYear)] as const) : null,
  ].filter((fact) => fact != null);
  const note = shelf ? shelfNote(shelf) : null;
  if (!work.description && facts.length === 0 && !note) return null;
  return (
    <div className="book-page-about space-y-4">
      {work.description ? <ReadMore text={work.description} /> : null}
      {facts.length > 0 ? (
        <dl className="flex flex-wrap gap-x-10 gap-y-2 text-[15px]">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="typed-caption">{term}</dt>
              <dd className="mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {note ? <p className="pencil pt-1 text-xl">{note}</p> : null}
    </div>
  );
}

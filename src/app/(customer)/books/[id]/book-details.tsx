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
    <p className="mt-3 text-lg text-muted-foreground">
      {named.map((author, index) => {
        const role = roleLabel(author.role);
        return (
          <span key={`${author.id ?? author.name}-${index}`}>
            {index > 0 ? ", " : null}
            <span className="text-foreground">{author.name}</span>
            {role ? <span className="text-sm"> ({role})</span> : null}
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
      <h1 className="font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl">
        {work.title.displayTitle}
      </h1>
      <Contributors authors={work.authors ?? []} />
      {lines.map((line) => (
        <p key={line} className="mt-1 text-sm text-muted-foreground">
          {line}
        </p>
      ))}
      {genres.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {genres.map((genre) => (
            <BookGenreTag
              key={genre.id}
              label={genre.name}
              href={`/books?q=${encodeURIComponent(genre.name)}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The description and the facts every edition shares: below the buy box on a phone. */
export function BookAbout({ work }: { work: CatalogWork }) {
  const facts = [
    work.language ? (["Language", languageName(work.language)] as const) : null,
    work.publishedYear ? (["First published", String(work.publishedYear)] as const) : null,
  ].filter((fact) => fact != null);
  if (!work.description && facts.length === 0) return null;
  return (
    <div className="book-page-about space-y-4">
      {work.description ? <ReadMore text={work.description} /> : null}
      {facts.length > 0 ? (
        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{term}</dt>
              <dd className="mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

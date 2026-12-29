import type { ReactNode } from "react";
import type { ShelfWork } from "@customer/api";
import { BookCard } from "../books/book-card";

/** Which books show at each width: two rows of two on a phone, two rows of three on a
 *  tablet, one row of five on a wide screen. Hidden ones are left out for screen readers
 *  too. */
const SHOWN = ["", "", "", "", "hidden sm:block", "hidden sm:block lg:hidden"] as const;

/** As many books as a shelf ever shows. */
export const SHELF_BOOKS = SHOWN.length;

/** A titled row of books, with an optional pencilled aside and an action ("See all"). */
export function Shelf({
  id,
  title,
  note,
  action,
  books,
}: {
  id: string;
  title: string;
  /** In pencil beside the title. */
  note?: string;
  action?: ReactNode;
  books: ShelfWork[];
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id={`${id}-heading`} className="font-display text-2xl font-bold md:text-[28px]">
              {title}
            </h2>
            {note ? <p className="pencil text-xl">{note}</p> : null}
          </div>
          {action}
        </div>
        <ul className="mt-5 grid grid-cols-2 items-start gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {books.slice(0, SHELF_BOOKS).map((book, index) => (
            <li key={book.id} className={SHOWN[index]}>
              <BookCard book={book} level="h3" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Coming to the books from another page. A change of filter keeps the page and dims it
 *  instead (see ../browse.tsx). In this route group so a book's own page doesn't get it.
 *  Muted, not the shared Skeleton: its accent is clay here. */
export default function Loading() {
  return (
    <div className="storefront-paper min-h-[70vh]" aria-busy="true" aria-label="Loading books">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-7 sm:px-6">
        <div className="h-9 w-48 animate-pulse bg-muted md:h-10" />
        <div className="mt-2 h-5 w-24 animate-pulse bg-muted" />
        <div className="mt-6 h-10 w-full animate-pulse bg-muted sm:max-w-md" />
        <div className="mt-8 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
          <div className="hidden space-y-3 lg:block">
            {Array.from({ length: 7 }, (_, index) => (
              <div
                key={index}
                className="h-4 animate-pulse bg-muted"
                style={{ width: `${60 + ((index * 17) % 35)}%` }}
              />
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index}>
                <div className="aspect-[2/3] animate-pulse rounded-lg bg-muted" />
                <div className="mt-3 h-4 w-4/5 animate-pulse bg-muted" />
                <div className="mt-2 h-3 w-1/2 animate-pulse bg-muted" />
                <div className="mt-3 h-4 w-1/3 animate-pulse bg-muted" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

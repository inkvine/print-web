import type { ReactNode } from "react";
import { ApiStatusBanner } from "@/components/api-status-banner";
import { BRAND } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import { InkvineMark, Wordmark } from "../(customer)/brand";

/** The page a store signs in on: deep sage (akwụkwọ ndụ, growth), a slim bar with the mark
 *  and the way to the books, the form in a column the vine runs through (./vine-sheet.tsx),
 *  and the terms stores work under beneath it. On a wide screen the column sits right of
 *  centre, leaving the left for the vine's coil; on a narrow one the coil sits above it. */
export function VineWall({
  children,
  notice,
}: {
  children: ReactNode;
  notice?: ReactNode;
}) {
  return (
    <>
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-[18px]">
        <a
          href={sectionUrl("customer", "/")}
          aria-label={`${BRAND} home`}
          className="flex items-center gap-2"
        >
          <InkvineMark tone="light" className="size-[26px] sm:size-[30px]" />
          <Wordmark className="text-[21px] sm:text-[24px]" />
          <span className="ml-1 hidden font-typed text-xs font-semibold uppercase tracking-[0.08em] sm:inline">
            for Sellers
          </span>
        </a>
        <a
          href={sectionUrl("customer", "/books")}
          className="inline-flex min-h-11 items-center text-[15px] font-semibold underline-offset-4 hover:underline"
        >
          Browse books
        </a>
      </header>
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-7 pb-12 pt-[170px] sm:px-10 lg:pt-[96px]">
        <div className="w-full max-w-[520px] lg:ml-auto lg:mr-[60px]">
          <ApiStatusBanner />
          {children}
          {notice ? (
            <p className="mt-16 max-w-[470px] text-[13px] leading-normal text-muted-foreground *:[a]:font-bold *:[a]:text-[var(--ground)] *:[a]:underline *:[a]:decoration-[1.5px] *:[a]:underline-offset-4">
              {notice}
            </p>
          ) : null}
        </div>
      </main>
    </>
  );
}

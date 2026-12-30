import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { InkvineMark, Stamp } from "../(customer)/brand";

/**
 * A reader's card, typed like a library card: "Inkvine · Reader's card" over a thin clay rule,
 * a title, the form, and a footer. It can show the reader's name and a stamp, and sit in its
 * pocket, which carries the brand's line. Tilted a little, as a card set down by hand.
 */
export function ReaderCard({
  title,
  children,
  footer,
  reader,
  stamp,
  pocket = false,
  tilt = -1,
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** The name typed on the card; "" leaves the line blank. Left out, there's no line. */
  reader?: string;
  /** A stamp across the top corner, like "Since Dec 2026". */
  stamp?: string;
  pocket?: boolean;
  tilt?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative w-full max-w-[500px]",
        pocket && "mb-10",
        className,
      )}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <section className="reader-card flex flex-col gap-4 px-[18px] pb-[22px] pt-[18px] sm:px-[30px] sm:pb-[26px] sm:pt-[22px]">
        <div className="flex items-baseline justify-between font-typed text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>Inkvine</span>
          <span>Reader&apos;s card</span>
        </div>
        {reader !== undefined ? (
          <p
            className="font-typed text-sm tracking-[0.04em]"
            aria-live="polite"
          >
            <span className="text-muted-foreground">READER&nbsp; </span>
            {reader.toUpperCase()}
          </p>
        ) : null}
        <div
          aria-hidden
          className="border-t-[1.5px] border-[var(--clay)] opacity-75"
        />
        {stamp ? (
          <Stamp
            size="fact"
            tilt={-7}
            className="absolute right-5 top-14 sm:right-6"
          >
            {stamp}
          </Stamp>
        ) : null}
        <h1 className="text-[28px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[30px]">
          {title}
        </h1>
        {children}
        {footer ? (
          <div className="flex flex-col gap-1.5 border-t border-dashed border-[var(--rule-soft)] pt-3.5 text-[15px] [&_a]:font-bold [&_a]:underline [&_a]:decoration-[1.5px] [&_a]:underline-offset-4">
            {footer}
          </div>
        ) : null}
        {pocket ? <div aria-hidden className="h-[66px]" /> : null}
      </section>
      {pocket ? (
        <div aria-hidden className="reader-pocket">
          <span className="font-typed text-xs font-semibold tracking-[0.16em] text-[#7a6a4f]">
            Books, passed hand to hand
          </span>
          <InkvineMark className="size-[30px] text-[var(--ink)] opacity-55" />
        </div>
      ) : null}
    </div>
  );
}

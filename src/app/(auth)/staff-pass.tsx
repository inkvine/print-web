import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { InkvineMark, Stamp, Wordmark } from "../(customer)/brand";
import type { SignInFrameProps } from "./frame";

/** The lanyard's metal clip: its body hangs from the strap and its tongue goes down through
 *  the pass's slot (14–27px below the pass's top edge, which is at 44 here). */
function Clip() {
  return (
    <svg
      aria-hidden
      width={30}
      height={70}
      viewBox="0 0 30 70"
      className="pointer-events-none absolute left-1/2 top-[-44px] z-[2] -ml-[15px]"
    >
      <rect x={2} y={2} width={26} height={18} rx={5} fill="#7d7f8c" />
      <rect x={6} y={6} width={18} height={4} rx={2} fill="#c3c4cc" />
      <path d="M10 20 L10 60 Q15 68 20 60 L20 20 Z" fill="#9a9ca8" />
      <rect x={13} y={22} width={2} height={36} fill="#c3c4cc" opacity={0.7} />
    </svg>
  );
}

/**
 * A staff pass on a lanyard: an ink band with the mark and "Staff", then the title, the form
 * and a footer on paper. Once we know whose it is, `lines` types it on the pass (name,
 * email). It hangs straight, so `tilt` is ignored.
 */
export function StaffPass({
  title,
  children,
  footer,
  stamp,
  lines,
  className,
}: SignInFrameProps & {
  /** Typed rows above the title, as [label, value]. */
  lines?: [string, ReactNode][];
  className?: string;
}) {
  return (
    <div className={cn("relative mt-11 w-full max-w-[420px]", className)}>
      {/* The strap runs up off the top of the page, behind everything else on it. */}
      <div
        aria-hidden
        className="staff-lanyard absolute bottom-[calc(100%+36px)] left-1/2 -z-10 -ml-[15px] h-[100vh]"
      />
      <div className="staff-pass-shadow">
        <section className="staff-pass">
          <div
            aria-hidden
            className="relative flex h-[84px] items-end justify-between bg-[var(--ink)] px-5 pb-3.5 text-[var(--ground)] sm:h-[92px] sm:px-[26px] sm:pb-4"
          >
            <span className="staff-pass-slot" />
            <span className="flex items-center gap-[7px]">
              <InkvineMark tone="light" className="size-[26px]" />
              <Wordmark className="text-[20px]" />
            </span>
            <span className="font-typed text-[15px] font-bold tracking-[0.32em]">STAFF</span>
          </div>
          <div className="flex flex-col gap-4 px-[18px] pb-6 pt-5 sm:px-7 sm:pb-[26px] sm:pt-[22px]">
            {lines?.length ? (
              <dl className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 border-b-[1.5px] border-[color:rgb(154_78_59/0.75)] pb-3.5 font-typed text-sm sm:grid-cols-[64px_minmax(0,1fr)]">
                {lines.map(([label, value]) => (
                  <Fragment key={label}>
                    <dt className="tracking-[0.08em] text-muted-foreground">{label}</dt>
                    <dd className="break-words">{value}</dd>
                  </Fragment>
                ))}
              </dl>
            ) : null}
            {stamp ? (
              <Stamp size="fact" tilt={-9} className="absolute right-5 top-[104px] sm:right-7 sm:top-[112px]">
                {stamp}
              </Stamp>
            ) : null}
            <h1 className="text-[26px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[28px]">
              {title}
            </h1>
            {children}
            {footer ? (
              <div className="flex flex-col gap-1.5 border-t border-dashed border-[var(--rule-soft)] pt-3.5 text-[15px] [&_a]:font-bold [&_a]:underline [&_a]:decoration-[1.5px] [&_a]:underline-offset-4">
                {footer}
              </div>
            ) : null}
          </div>
        </section>
      </div>
      <Clip />
    </div>
  );
}

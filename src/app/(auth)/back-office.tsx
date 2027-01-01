import type { ReactNode } from "react";
import { ApiStatusBanner } from "@/components/api-status-banner";
import { OPERATOR } from "@/lib/business";
import { INK, InkvineMark, Wordmark } from "../(customer)/brand";
import { PhoneWall, WideWall } from "./uli-wall";

/** The page staff sign in on: the readers' uli wall seen from behind (mirrored, in faint ink
 *  on paper), a slim bar saying whose door this is, and the staff pass in the middle. */
export function BackOffice({ children }: { children: ReactNode }) {
  return (
    <>
      <WideWall color={INK.ink} className="-scale-x-100" />
      <PhoneWall color={INK.ink} className="-scale-x-100" />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-[18px]">
        <span className="flex items-center gap-2">
          <InkvineMark className="size-[26px] sm:size-[30px]" />
          <Wordmark className="text-[21px] sm:text-[24px]" />
          <span className="ml-1 hidden font-typed text-xs font-semibold uppercase tracking-[0.08em] sm:inline">
            Admin
          </span>
        </span>
        <span className="font-typed text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <span className="hidden sm:inline">{OPERATOR} · </span>Staff only
        </span>
      </header>
      <main className="relative z-10 flex flex-col items-center px-3.5 pb-12 pt-2 sm:pt-4">
        <div className="flex w-full max-w-[420px] flex-col items-center">
          <ApiStatusBanner />
          {children}
        </div>
      </main>
    </>
  );
}

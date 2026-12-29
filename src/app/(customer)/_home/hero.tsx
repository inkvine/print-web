import { cn } from "@/lib/utils";

import { PencilUnderline } from "../brand";
import { CatalogSearchForm } from "../books/catalog-search-form";
import { pressFont } from "./press-font";
import { WornStack } from "./worn-stack";

/** What the site is, in the brand's line, and a search; beside it the worn stack, with its
 *  "Second life" stamp drawn on one book. The line is set in a type cut from printed pages,
 *  whose own spread is the ink (./press-font.ts), a size up from other headlines as its
 *  letters are smaller. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-heading" className="relative">
      <span aria-hidden className="stain left-[3%] top-[120px] h-[90px] w-[120px]" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-12 gap-y-10 px-4 pb-11 pt-10 sm:px-6 md:pt-[52px]">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-[18px]">
          <p className="typed-label">New &amp; pre-loved · Every reader</p>
          <h1
            id="hero-heading"
            className={cn(
              pressFont.className,
              "mb-1.5 text-[clamp(2.8125rem,5.625vw,4.5rem)] font-normal leading-none tracking-normal",
            )}
          >
            Books, passed{" "}
            <span className="relative inline-block text-[var(--clay)]">
              hand to hand.
              <PencilUnderline />
            </span>
          </h1>
          <p className="max-w-[560px] text-lg leading-[1.55] md:text-[19px]">
            New and pre-loved books from independent sellers across Nigeria. Storybooks to
            textbooks, thrillers to research.
          </p>
          <CatalogSearchForm size="hero" className="mt-1 max-w-[600px]" />
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] justify-center">
          <WornStack className="block h-auto w-full max-w-[460px]" />
        </div>
      </div>
    </section>
  );
}

import { IS_STAGING } from "@/lib/stage";

/**
 * On the staging build only, a label on every page of every section. It floats at the
 * bottom because the seller and admin sidebars are fixed to the top of the screen, and
 * clicks pass through it. The storefront's ochre with ink type: noticed, never mistaken
 * for an error.
 */
export function StagingBanner() {
  if (!IS_STAGING) return null;
  return (
    <p
      role="note"
      className="pointer-events-none fixed bottom-2 left-1/2 z-[100] w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 rounded-full bg-[#c9a464] px-3 py-1 text-center text-xs font-medium text-[#2f3247] shadow-sm print:hidden"
    >
      Staging: test data and test payments. Nothing here is real.
    </p>
  );
}

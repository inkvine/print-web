import Link from "next/link";
import { BUYER_PROTECTION, BUYER_PROTECTION_SOURCES } from "@/content/buyer-protection";
import { POLICY_PATHS } from "@/content/policies";
import { BRAND } from "@/lib/business";
import { STAMP_TILTS, Stamp } from "../brand";

const FACTS = [
  { key: "verifiedStores", stamp: "Verified" },
  { key: "paidOnArrival", stamp: "On arrival" },
  { key: "sentInSevenDays", stamp: "7 days" },
  { key: "reportProblems", stamp: "4 days" },
] as const;

/** Right under the hero: what buying here promises, each fact stamped, with a note to
 *  where it's set out in full. */
export function KeyFacts() {
  return (
    <section aria-labelledby="key-facts-heading">
      <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
        <div className="sheet sheet-2 px-5 pb-4 pt-[18px] sm:px-[26px]">
          <div className="typed-label rule-double flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
            <h2 id="key-facts-heading" className="text-foreground">
              Key facts
            </h2>
            <span>Buying on {BRAND}</span>
          </div>
          <dl className="grid gap-x-10 md:grid-cols-2">
            {FACTS.map((fact, index) => (
              <div
                key={fact.key}
                className="rule-dashed grid grid-cols-[8.75rem_minmax(0,1fr)] items-center gap-4 py-3.5"
              >
                <Stamp as="dt" size="fact" tilt={STAMP_TILTS[index]} className="justify-self-start">
                  {fact.stamp}
                </Stamp>
                <dd className="leading-snug">
                  {BUYER_PROTECTION[fact.key]}
                  <sup className="ml-0.5 text-[11px] font-bold">
                    <a
                      href={`#key-fact-${index + 1}`}
                      aria-label={`Note ${index + 1}`}
                      className="text-accent hover:underline"
                    >
                      {index + 1}
                    </a>
                  </sup>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <ol aria-label="Notes" className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] leading-normal text-muted-foreground">
              {FACTS.map((fact, index) => (
                <li key={fact.key} id={`key-fact-${index + 1}`} className="scroll-mt-24">
                  {index + 1} ·{" "}
                  <Link
                    href={BUYER_PROTECTION_SOURCES[fact.key].href}
                    className="text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
                  >
                    {BUYER_PROTECTION_SOURCES[fact.key].label}
                  </Link>
                </li>
              ))}
            </ol>
            <Link
              href={POLICY_PATHS.howItWorks}
              className="text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
            >
              How buying works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

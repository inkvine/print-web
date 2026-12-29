import Link from "next/link";
import { BUYER_PROTECTION } from "@/content/buyer-protection";
import { POLICY_PATHS } from "@/content/policies";
import { BRAND } from "@/lib/business";
import { STAMP_TILTS, Stamp } from "../../brand";

const POINTS = [
  { stamp: "On arrival", text: BUYER_PROTECTION.paidOnArrival },
  { stamp: "Until shipped", text: BUYER_PROTECTION.cancelFree },
  { stamp: "7 days", text: BUYER_PROTECTION.sentInSevenDays },
  { stamp: "4 days", text: BUYER_PROTECTION.reportProblems },
];

/** What every order on the page is covered by, each point stamped (wording in
 *  src/content/buyer-protection.ts). */
export function BuyerProtection() {
  return (
    <section className="book-page-protect" aria-labelledby="buyer-protection">
      <div className="sheet sheet-2 px-5 pb-2.5 pt-[18px] sm:px-[26px]">
        <div className="typed-label rule-double flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
          <h2 id="buyer-protection" className="text-foreground">
            Buying on {BRAND} is protected
          </h2>
          <Link
            href={POLICY_PATHS.howItWorks}
            className="font-[family-name:var(--font-storefront-sans)] text-sm font-bold normal-case tracking-normal text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
          >
            How buying works
          </Link>
        </div>
        <dl className="grid gap-x-10 md:grid-cols-2">
          {POINTS.map((point, index) => (
            <div
              key={point.stamp}
              className="rule-dashed grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4 py-[13px] sm:grid-cols-[9.375rem_minmax(0,1fr)]"
            >
              <Stamp as="dt" size="fact" tilt={STAMP_TILTS[index]} className="justify-self-start">
                {point.stamp}
              </Stamp>
              <dd className="leading-snug">{point.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

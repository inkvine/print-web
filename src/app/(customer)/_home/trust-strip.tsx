import Link from "next/link";
import { BadgeCheck, PackageCheck, RotateCcw } from "lucide-react";
import { BUYER_PROTECTION } from "@/content/buyer-protection";
import { POLICY_PATHS } from "@/content/policies";
import { BRAND } from "@/lib/business";

/** Right under the hero, which already says the store is paid after the books arrive. */
const POINTS = [
  { icon: BadgeCheck, text: BUYER_PROTECTION.verifiedStores },
  { icon: RotateCcw, text: BUYER_PROTECTION.cancelFree },
  { icon: PackageCheck, text: BUYER_PROTECTION.sentInSevenDays },
];

export function TrustStrip() {
  return (
    <section aria-label={`Buying on ${BRAND}`} className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:gap-x-8">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="size-4 shrink-0 text-accent" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        <Link
          href={POLICY_PATHS.howItWorks}
          className="shrink-0 text-sm font-semibold text-accent underline-offset-4 hover:underline"
        >
          How buying works
        </Link>
      </div>
    </section>
  );
}

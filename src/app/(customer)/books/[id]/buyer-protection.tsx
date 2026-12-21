import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/business";

/** What every order on the page is covered by. The wording follows /how-it-works,
 *  /refunds and /delivery; change them together. */
export function BuyerProtection() {
  const points = [
    "We pay the store only after your books arrive.",
    "Cancel free until it ships.",
    "Not sent within 7 days of paying? Full refund.",
    "Something wrong? Report it within 4 days of delivery.",
  ];
  return (
    <section
      className="book-page-protect border border-border bg-card p-5 sm:p-6"
      aria-labelledby="buyer-protection"
    >
      <h2 id="buyer-protection" className="flex items-center gap-2 font-display text-lg font-bold">
        <ShieldCheck className="size-5 text-accent" aria-hidden />
        Buying on {BRAND} is protected
      </h2>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {points.map((point) => (
          <li key={point} className="flex gap-2">
            <span aria-hidden className="text-accent">
              ✓
            </span>
            {point}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">
        <Link href="/how-it-works" className="underline underline-offset-2 hover:text-foreground">
          How buying works
        </Link>
        {" · "}
        <Link href="/refunds" className="underline underline-offset-2 hover:text-foreground">
          Refunds
        </Link>
        {" · "}
        <Link href="/delivery" className="underline underline-offset-2 hover:text-foreground">
          Delivery
        </Link>
      </p>
    </section>
  );
}

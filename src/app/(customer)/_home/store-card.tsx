import Link from "next/link";
import { Check } from "lucide-react";
import type { StoreForSale } from "@customer/api";
import { INK } from "../brand";
import { ordersCompletedLabel, storeSince } from "../stores/store-facts";

/** A store with books for sale, as a bookplate: its name, how long and how much it has
 *  sold, and that it's verified (every store that can sell is). */
export function StoreCard({ store }: { store: StoreForSale }) {
  const facts = [
    storeSince(store.memberSince),
    `${store.books.toLocaleString("en-NG")} ${store.books === 1 ? "book" : "books"}`,
  ].filter(Boolean);
  const orders = ordersCompletedLabel(store.ordersCompleted);
  return (
    <Link
      href={`/stores/${store.id}`}
      className="bookplate group flex h-full flex-col items-center gap-1 px-4 pb-[18px] pt-5 text-center text-foreground"
    >
      <svg aria-hidden width="64" height="18" viewBox="0 0 64 18">
        <path
          d="M4 12 C14 4 22 16 32 9 C40 4 48 4 50 9 C52 14 44 15 44 11"
          fill="none"
          stroke={INK.ink}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path d="M20 10 C16 6 16 2 18 1 C21 3 21 7 20 10 Z" fill={INK.sage} />
        <circle cx={58} cy={10} r={2} fill={INK.clay} />
      </svg>
      <span className="font-typed text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Ex libris
      </span>
      <strong className="text-base underline-offset-4 group-hover:underline">{store.name}</strong>
      <span className="text-[13px] text-muted-foreground">{facts.join(" · ")}</span>
      {orders ? <span className="text-[13px] text-muted-foreground">{orders}</span> : null}
      <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[var(--sage-ink)]">
        <Check className="size-3.5" strokeWidth={2.4} aria-hidden />
        Verified
      </span>
    </Link>
  );
}

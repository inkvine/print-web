import Link from "next/link";
import type { StoreForSale } from "@customer/api";
import { cn } from "@/lib/utils";
import { variantForLabel } from "../books/book-genre-tag";
import { ordersCompletedLabel, storeSince } from "../stores/store-facts";

/** A store with books for sale: its logo (or initial), name, and how long and how much it
 *  has sold. */
export function StoreCard({ store }: { store: StoreForSale }) {
  const facts = [
    storeSince(store.memberSince),
    `${store.books.toLocaleString("en-NG")} ${store.books === 1 ? "book" : "books"}`,
  ].filter(Boolean);
  const orders = ordersCompletedLabel(store.ordersCompleted);
  return (
    <Link
      href={`/stores/${store.id}`}
      className="flex h-full items-center gap-3 border border-border bg-card p-4 transition-colors hover:border-primary/50"
    >
      {store.logo ? (
        <img src={store.logo} alt="" className="size-12 shrink-0 rounded-full object-cover" />
      ) : (
        <span
          aria-hidden
          className={cn(
            variantForLabel(store.name),
            "font-display flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-bold text-[var(--accent-foreground)]",
          )}
        >
          {store.name.trim().charAt(0).toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-semibold">{store.name}</span>
        <span className="block text-xs text-muted-foreground">{facts.join(" · ")}</span>
        {orders ? <span className="block text-xs text-muted-foreground">{orders}</span> : null}
      </span>
    </Link>
  );
}

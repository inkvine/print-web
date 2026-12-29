import Link from "next/link";
import {
  formatPrice,
  type PublicStoreWork,
} from "@customer/api";
import { firstImage } from "@/lib/cover";
import { cn } from "@/lib/utils";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { tintFor } from "../../brand";

type StoreWorkCardProps = {
  listing: PublicStoreWork;
  storeId: string;
  className?: string;
};

export function StoreWorkCard({
  listing,
  storeId,
  className,
}: StoreWorkCardProps) {
  const { work, minPrice } = listing;
  const cover = firstImage(work.images);
  const author = work.authors?.[0]?.name;
  const href = `/books/${work.id}?store=${storeId}#buy`;

  return (
    <article className={cn("group", className)}>
      <Link href={href} className="block">
        <div className={cn("cover aspect-[2/3]", !cover && tintFor(work.title))}>
          {cover ? (
            <img
              src={cover}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <BookCoverFallback />
          )}
        </div>
      </Link>

      <div className="mt-3 space-y-1.5">
        <Link href={href}>
          <h2 className="text-[15px] font-bold leading-[1.35] underline-offset-4 group-hover:underline">
            {work.title}
          </h2>
        </Link>

        {author ? (
          <p className="text-sm text-muted-foreground">{author}</p>
        ) : (
          <p className="text-sm text-muted-foreground">Unknown author</p>
        )}

        {minPrice != null ? (
          <p className="text-[15px] font-bold tabular-nums">{formatPrice(minPrice)}</p>
        ) : null}
      </div>
    </article>
  );
}

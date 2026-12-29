import Link from "next/link";
import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import {
  readWorkById,
  readWorkOffers,
  type CatalogWork,
  type DeliverToPlace,
  type WorkOffers,
} from "@customer/api";
import type { BaseResponse } from "@/lib/model";
import { firstImage } from "@/lib/cover";
import { conditionGroup } from "@/lib/condition";
import { resolveDeliverTo } from "@/lib/deliver-to-server";
import { sectionUrl } from "@/lib/sections";
import { cn } from "@/lib/utils";
import { bookExcerpt } from "../excerpt";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { tintFor, wornCorners } from "../../brand";
import { BookAbout, BookHeading, type ShelfCount } from "./book-details";
import { bookJsonLd, serializeJsonLd } from "./book-json-ld";
import { BookOffers } from "./book-offers";
import { BuyerProtection } from "./buyer-protection";

/** Shared by the metadata and the page within one request: one fetch. */
const getWork = cache(async (id: string): Promise<CatalogWork | null> => {
  try {
    const res = await apiFetch<BaseResponse<CatalogWork>>(readWorkById(id));
    return res.data ?? null;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
});

function byline(work: CatalogWork): string | null {
  const authors = (work.authors ?? [])
    .filter((author) => author.name && (author.role || "AUTHOR").toUpperCase() === "AUTHOR")
    .map((author) => author.name);
  return authors.length > 0 ? authors.join(", ") : null;
}

function describe(work: CatalogWork): string {
  return (
    bookExcerpt(work.description, 160) ??
    `Buy ${work.title.displayTitle} new or second-hand from independent bookstores in Nigeria.`
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const work = await getWork(id);
  if (!work) return { title: "Book not found" };
  const by = byline(work);
  const title = by ? `${work.title.displayTitle} by ${by}` : work.title.displayTitle;
  const description = describe(work);
  const cover = firstImage(work.images);
  return {
    title,
    description,
    alternates: { canonical: `/books/${id}` },
    openGraph: {
      type: "book",
      title,
      description,
      url: `/books/${id}`,
      ...(cover ? { images: [{ url: cover, alt: work.title.displayTitle }] } : {}),
    },
    twitter: { card: "summary", title, description, ...(cover ? { images: [cover] } : {}) },
  };
}

/** New and pre-loved copies for sale, counted as the copies list counts them. */
function shelfCount(offers: WorkOffers): ShelfCount {
  const used = offers.offers.filter((offer) => conditionGroup(offer.condition) === "USED").length;
  return { newCopies: offers.offers.length - used, usedCopies: used };
}

/** Null when the copies couldn't be read: the page says so rather than "no copies". */
async function getOffers(workId: string, place: DeliverToPlace | null): Promise<WorkOffers | null> {
  try {
    const res = await apiFetch<BaseResponse<WorkOffers>>(readWorkOffers(workId, place));
    return res.data ?? null;
  } catch (err) {
    // A place the API won't quote to: show the copies without delivery.
    if (place && err instanceof ApiError && err.status === 422) return getOffers(workId, null);
    return null;
  }
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const place = await resolveDeliverTo();
  const [work, offers] = await Promise.all([getWork(id), getOffers(id, place)]);
  if (!work) notFound();

  const cover = firstImage(work.images);
  const title = work.title.displayTitle;
  const shelf = offers ? shelfCount(offers) : null;
  const jsonLd = bookJsonLd({
    work,
    offers,
    url: sectionUrl("customer", `/books/${id}`),
    description: bookExcerpt(work.description, 500),
    image: cover,
  });

  return (
    <div className="storefront-paper min-h-[70vh]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6">
        <nav aria-label="Breadcrumb" className="typed-label typed-small">
          <ol className="flex min-w-0 items-baseline gap-1.5">
            <li className="shrink-0">
              <Link href="/books" className="underline-offset-4 hover:text-foreground hover:underline">
                Books
              </Link>
            </li>
            <li aria-hidden className="shrink-0">
              /
            </li>
            <li className="min-w-0 truncate normal-case tracking-normal text-foreground">
              <span aria-current="page">{title}</span>
            </li>
          </ol>
        </nav>

        <div className="book-page mt-6">
          <div className="book-page-cover">
            <div
              className={cn(
                "cover aspect-[2/3]",
                shelf && shelf.usedCopies > 0 && ["cover-worn", wornCorners(work.id)],
                !cover && tintFor(title),
              )}
            >
              {cover ? (
                <img src={cover} alt="" className="h-full w-full object-cover" />
              ) : (
                <BookCoverFallback />
              )}
            </div>
          </div>

          <BookHeading work={work} />
          <BookAbout work={work} shelf={shelf} />

          {offers ? (
            <Suspense fallback={null}>
              <BookOffers
                data={offers}
                work={{
                  id,
                  title,
                  cover,
                  author: byline(work),
                  language: work.language,
                }}
              />
            </Suspense>
          ) : (
            <aside className="book-page-buy sheet px-6 py-[22px]" aria-live="polite">
              <p className="font-display text-lg font-bold">Couldn&apos;t load copies</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Something went wrong on our side. Refresh the page to try again.
              </p>
            </aside>
          )}

          <BuyerProtection />
        </div>
      </div>
    </div>
  );
}

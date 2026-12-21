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
import { resolveDeliverTo } from "@/lib/deliver-to-server";
import { sectionUrl } from "@/lib/sections";
import { bookExcerpt } from "../book-listing-details";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { BookAbout, BookHeading } from "./book-details";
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
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
        <Breadcrumb>
          <BreadcrumbList className="text-xs uppercase tracking-[0.14em]">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/books">Books</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate normal-case tracking-normal">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="book-page mt-6">
          <div className="book-page-cover">
            <div className="book-cover aspect-[2/3] overflow-hidden bg-muted">
              {cover ? (
                <img src={cover} alt="" className="h-full w-full object-cover" />
              ) : (
                <BookCoverFallback />
              )}
            </div>
          </div>

          <BookHeading work={work} />
          <BookAbout work={work} />

          {offers ? (
            <Suspense fallback={null}>
              <BookOffers
                data={offers}
                workTitle={title}
                workCover={cover}
                workLanguage={work.language}
              />
            </Suspense>
          ) : (
            <aside className="book-page-buy border border-border bg-card p-5" aria-live="polite">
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

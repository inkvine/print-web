import Link from "next/link";
import { Suspense } from "react";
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
import { BookOffers } from "./book-offers";
import { BuyerProtection } from "./buyer-protection";

async function getWork(id: string): Promise<CatalogWork | null> {
  try {
    const res = await apiFetch<BaseResponse<CatalogWork>>(readWorkById(id));
    return res.data ?? null;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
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

  return (
    <div className="storefront-paper min-h-[70vh]">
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

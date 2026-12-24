import { cache } from "react";
import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { POLICY_PATHS } from "@/content/policies";
import { readWorksForSale, type ShelfResponse } from "@customer/api";
import { Browse } from "../browse";
import {
  PAGE_SIZE,
  readBrowseParams,
  toApiParams,
  type BrowseParams,
  type SearchParamsRecord,
} from "../browse-params";

type Props = { searchParams: Promise<SearchParamsRecord> };

/** Shared by the metadata and the page within one request: one fetch. Null when it fails;
 *  the page then fetches it in the browser. */
const getFirstPage = cache(async (url: string): Promise<ShelfResponse | null> => {
  try {
    return await apiFetch<ShelfResponse>(url);
  } catch {
    return null;
  }
});

function firstPageUrl(params: BrowseParams): string {
  return readWorksForSale({ ...toApiParams(params), page: 1, size: PAGE_SIZE });
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = readBrowseParams(await searchParams);
  const shelf = await getFirstPage(firstPageUrl(params));
  const genre = params.genre
    ? shelf?.facets?.genres.find((facet) => facet.id === params.genre)
    : undefined;
  const title = params.q ? `Search: ${params.q}` : genre ? `${genre.name} books` : "Books";
  const description = `${genre ? `${genre.name} books` : "Books"} for sale from independent sellers across Nigeria, new and second-hand.`;
  // One page per genre; the other filters and the order are views of it.
  const canonical = genre ? `/books?genre=${genre.id}` : "/books";
  return {
    title,
    description,
    alternates: { canonical },
    // A search is a view of the catalog, not a page of its own.
    ...(params.q ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title, description, url: canonical },
  };
}

export default async function BooksPage({ searchParams }: Props) {
  const params = readBrowseParams(await searchParams);
  const initial = await getFirstPage(firstPageUrl(params));
  return (
    <div className="storefront-paper min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
        <Browse params={params} initial={initial} sellHref={POLICY_PATHS.sell} />
      </div>
    </div>
  );
}

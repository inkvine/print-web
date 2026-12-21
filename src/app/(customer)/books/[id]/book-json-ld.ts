import type { CatalogWork, WorkOffers } from "@customer/api";
import { toKobo } from "@/lib/format-price";

type Person = { "@type": "Person"; name: string };

/** The schema.org property for each contributor role; other roles are left out. */
const ROLE_PROPERTY: Record<string, "author" | "translator" | "illustrator" | "editor"> = {
  AUTHOR: "author",
  TRANSLATOR: "translator",
  ILLUSTRATOR: "illustrator",
  EDITOR: "editor",
};

function koboToAmount(kobo: number): string {
  return (kobo / 100).toFixed(2);
}

/**
 * The book for search engines (schema.org Book), with the copies for sale as one
 * AggregateOffer: lowest and highest price and how many. With copies for sale it is
 * also a Product, which Google needs before it shows a price in search results; a
 * Product with no offers is an error in Google's checker, so without copies it is a Book only.
 */
export function bookJsonLd({
  work,
  offers,
  url,
  description,
  image,
}: {
  work: CatalogWork;
  offers: WorkOffers | null;
  url: string;
  description: string | null;
  image: string | null;
}): Record<string, unknown> {
  const people: Partial<Record<(typeof ROLE_PROPERTY)[string], Person[]>> = {};
  for (const contributor of work.authors ?? []) {
    const property = ROLE_PROPERTY[(contributor.role || "AUTHOR").toUpperCase()];
    if (!property || !contributor.name) continue;
    (people[property] ??= []).push({ "@type": "Person", name: contributor.name });
  }

  const prices = (offers?.offers ?? []).map((offer) => toKobo(offer.price));
  const currency = offers?.offers[0]?.currency ?? "NGN";

  return {
    "@context": "https://schema.org",
    "@type": prices.length > 0 ? ["Book", "Product"] : "Book",
    name: work.title.displayTitle,
    url,
    ...(image ? { image } : {}),
    ...(description ? { description } : {}),
    ...(work.language ? { inLanguage: work.language } : {}),
    ...people,
    ...(prices.length > 0
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: currency,
            lowPrice: koboToAmount(Math.min(...prices)),
            highPrice: koboToAmount(Math.max(...prices)),
            offerCount: prices.length,
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };
}

/** For a <script type="application/ld+json">. Titles and descriptions come from stores and
 *  catalog imports, so `<` is escaped: "</script>" in one can't end the script early. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

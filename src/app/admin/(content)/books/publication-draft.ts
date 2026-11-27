import {
  formatProductForm,
  type ProductForm,
  type Publication,
  type PublicationCreatePayload,
  type PublicationUpdatePayload,
} from "@/lib/api/publication";

export const ISBN_PATTERN = /^[0-9Xx-]{10,17}$/;
export const ISBN_ERROR_MESSAGE = "Use a valid ISBN-10 or ISBN-13";
export const PUBLISHED_DATE_ERROR =
  "Use a year, month, or day: 1969, 1969-10, or 1969-10-21.";

export type { ProductForm };
export { formatProductForm };

export type PublishingStatus = "ACTIVE" | "OUT_OF_PRINT" | "FORTHCOMING";

export type PublicationDraft = {
  images: string[];
  isbn13: string;
  title: string;
  language: string;
  productForm: ProductForm;
  edition: string;
  editionNumber: string;
  publishedDate: string;
  countryOfPublication: string;
  publishingStatus: "" | PublishingStatus;
  publisherId: string;
  publisherName: string;
  imprintName: string;
  seriesId: string;
  seriesTitle: string;
  seriesNumber: string;
  volumeNumber: string;
  pageCount: string;
  weightG: string;
  heightMm: string;
  widthMm: string;
  thicknessMm: string;
  isVerified: boolean;
};

export const EMPTY_PUBLICATION_DRAFT: PublicationDraft = {
  images: [],
  isbn13: "",
  title: "",
  language: "",
  productForm: "PAPERBACK",
  edition: "",
  editionNumber: "",
  publishedDate: "",
  countryOfPublication: "",
  publishingStatus: "",
  publisherId: "",
  publisherName: "",
  imprintName: "",
  seriesId: "",
  seriesTitle: "",
  seriesNumber: "",
  volumeNumber: "",
  pageCount: "",
  weightG: "",
  heightMm: "",
  widthMm: "",
  thicknessMm: "",
  isVerified: true,
};

export function optionalInt(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function publishedDateError(value: string): string | null {
  const date = value.trim();
  if (!date) return null;
  if (/^\d{4}$/.test(date)) return null;
  const month = date.match(/^\d{4}-(\d{2})$/);
  if (month) {
    const monthNumber = Number(month[1]);
    return monthNumber >= 1 && monthNumber <= 12 ? null : PUBLISHED_DATE_ERROR;
  }
  const day = date.match(/^\d{4}-(\d{2})-(\d{2})$/);
  if (day) {
    const monthNumber = Number(day[1]);
    const dayNumber = Number(day[2]);
    if (monthNumber >= 1 && monthNumber <= 12 && dayNumber >= 1 && dayNumber <= 31) return null;
  }
  return PUBLISHED_DATE_ERROR;
}

function numberText(value: number | null | undefined) {
  return value != null ? String(value) : "";
}

export function isbnFieldError(value: string): string | null {
  const isbn = value.trim();
  if (isbn && !ISBN_PATTERN.test(isbn)) return ISBN_ERROR_MESSAGE;
  return null;
}

export function draftFromPublication(publication: Publication): PublicationDraft {
  const publishingStatus = publication.publishingStatus;
  const form = publication.productForm;
  return {
    images: publication.images ?? [],
    isbn13: publication.isbn13 ?? "",
    title: publication.title ?? "",
    language: publication.language ?? "",
    productForm:
      form === "HARDCOVER" || form === "EBOOK" || form === "AUDIOBOOK" || form === "OTHER"
        ? form
        : "PAPERBACK",
    edition: publication.editionStatement ?? "",
    editionNumber: numberText(publication.editionNumber),
    publishedDate: publication.publishedDate ?? "",
    countryOfPublication: publication.countryOfPublication ?? "",
    publishingStatus:
      publishingStatus === "ACTIVE" ||
      publishingStatus === "OUT_OF_PRINT" ||
      publishingStatus === "FORTHCOMING"
        ? publishingStatus
        : "",
    publisherId: publication.publisher?.id ?? "",
    publisherName: publication.publisher?.name ?? "",
    imprintName: publication.imprintName ?? "",
    seriesId: publication.series?.id ?? "",
    seriesTitle: publication.series?.title ?? "",
    seriesNumber: publication.seriesNumber ?? "",
    volumeNumber: numberText(publication.volumeNumber),
    pageCount: numberText(publication.pageCount),
    weightG: numberText(publication.weightG),
    heightMm: numberText(publication.heightMm),
    widthMm: numberText(publication.widthMm),
    thicknessMm: numberText(publication.thicknessMm),
    isVerified: publication.isVerified,
  };
}

export function publicationFieldsFromDraft(
  draft: PublicationDraft,
  workTitle: string,
  workId?: string,
): Omit<PublicationUpdatePayload, "isVerified"> | PublicationCreatePayload {
  const isbn = draft.isbn13.trim();
  const title = draft.title.trim();
  return {
    ...(workId ? { workId: workId } : {}),
    images: draft.images,
    isbn13: isbn || null,
    title: !title || title === workTitle.trim() ? null : title,
    language: draft.language.trim() || null,
    productForm: draft.productForm,
    edition: draft.edition.trim() || null,
    editionNumber: optionalInt(draft.editionNumber) ?? null,
    publishedDate: draft.publishedDate.trim() || null,
    countryOfPublication: draft.countryOfPublication.trim() || null,
    publishingStatus: draft.publishingStatus || null,
    publisherId: draft.publisherId || null,
    imprintName: draft.imprintName.trim() || null,
    seriesId: draft.seriesId || null,
    seriesNumber: draft.seriesNumber.trim() || null,
    volumeNumber: optionalInt(draft.volumeNumber) ?? null,
    pageCount: optionalInt(draft.pageCount) ?? null,
    weightG: optionalInt(draft.weightG) ?? null,
    heightMm: optionalInt(draft.heightMm) ?? null,
    widthMm: optionalInt(draft.widthMm) ?? null,
    thicknessMm: optionalInt(draft.thicknessMm) ?? null,
  };
}

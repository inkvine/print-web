import {
  findIdentifier,
  payoutName,
  type IdentifierStatus,
  type LegalEntity,
  type LegalEntityIdentifier,
  type ReviewReason,
} from "@/lib/api/legal-entity";
import { BUSINESS } from "@/lib/business";

/** Shown in place of the generic status labels for a registry check. */
export const IDENTIFIER_STATUS_LABELS: Record<IdentifierStatus, string> = {
  FOUND: "Found",
  NOT_FOUND: "Not found",
  INACTIVE: "Company inactive",
  UNCHECKED: "Not checked yet",
};

/** For staff: why a merchant is waiting for them. */
export const REVIEW_REASON_LABELS: Record<ReviewReason, string> = {
  AWAITING_BANK_MATCH: "Waiting for a payout account",
  NAME_MISMATCH: "Payout account in another name",
  DUPLICATE: "Number verified on another merchant",
};

export const ENTITY_TYPE_LABELS = {
  INDIVIDUAL: "Individual",
  BUSINESS: "Business",
} as const;

/** "NIN ending 8901" or "CAC RC123456". */
export function identifierLabel(item: LegalEntityIdentifier): string {
  if (item.kind === "NIN") return item.last4 ? `NIN ending ${item.last4}` : "NIN";
  return item.cacNumber ? `CAC ${item.cacNumber}` : "CAC number";
}

export type Guidance = {
  tone: "success" | "info" | "warning" | "error";
  text: string;
};

/** What the merchant's verification status means for them, and what to do next. */
export function legalEntityGuidance(entity: LegalEntity | null): Guidance {
  if (!entity || !entity.entityType) {
    return {
      tone: "info",
      text: "Say whether you sell as an individual or a business, then add your details to get verified.",
    };
  }
  const name = payoutName(entity);
  switch (entity.status) {
    case "VERIFIED":
      return {
        tone: "success",
        text: entity.verifiedAt
          ? `Verified on ${new Date(entity.verifiedAt).toLocaleDateString()}.`
          : "Verified.",
      };
    case "UNVERIFIED":
      return {
        tone: "info",
        text:
          entity.entityType === "BUSINESS"
            ? "Add your CAC number and your NIN to get verified."
            : "Add your NIN to get verified.",
      };
    case "REJECTED": {
      const missing = entity.identifiers.filter((item) => item.status === "NOT_FOUND");
      return missing.length
        ? {
            tone: "error",
            text: `The registry has no record of your ${missing.map(identifierLabel).join(" or ")}. Check the number and save again.`,
          }
        : {
            tone: "error",
            text: `Our team couldn't verify these details. Contact us at ${BUSINESS.supportEmail} to find out why.`,
          };
    }
    case "PENDING":
      switch (entity.reviewReason) {
        case "AWAITING_BANK_MATCH":
          return {
            tone: "info",
            text: name
              ? `The registry has you as ${name}. Add a payout account in that name to finish verification.`
              : "Add a payout account in your registered name to finish verification.",
          };
        case "NAME_MISMATCH":
          return {
            tone: "warning",
            text: name
              ? `Your new payout account isn't in the name ${name}, so our team is checking it.`
              : "Your new payout account isn't in your registered name, so our team is checking it.",
          };
        case "DUPLICATE":
          return {
            tone: "warning",
            text: "These numbers are already verified on another account, so our team is checking them.",
          };
        default:
          return findIdentifier(entity, "CAC")?.status === "INACTIVE"
            ? {
                tone: "warning",
                text: "The CAC lists your company as inactive, so our team is checking it.",
              }
            : { tone: "info", text: "Our team is checking your details." };
      }
  }
}

export const GUIDANCE_TONE_CLASSES: Record<Guidance["tone"], string> = {
  success: "text-emerald-700 dark:text-emerald-400",
  info: "text-muted-foreground",
  warning: "text-amber-700 dark:text-amber-400",
  error: "text-destructive",
};

/**
 * Who runs Inkvine and how to reach them: the one place these details live.
 * The footer and every policy read them from here, so a
 * change is made once. Policies use them as {{tokens}} (see POLICY_TOKENS).
 */

export const BRAND = "Inkvine";
export const OPERATOR = "Inkvine Commerce";
export const DOMAIN = "inkvinebooks.com";

export const BUSINESS = {
  brand: BRAND,
  operator: OPERATOR,
  domain: DOMAIN,
  address: "Lagos, Nigeria",
  supportEmail: "support@inkvinebooks.com",
  /** When the current versions of the policies take effect, e.g. "1 February 2027". */
  policiesEffectiveDate: "1st February 2027",
} as const;

/** Replaces {{name}} in policy text with the business details. */
export const POLICY_TOKENS: Record<string, string> = {
  brand: BUSINESS.brand,
  operator: BUSINESS.operator,
  domain: BUSINESS.domain,
  address: BUSINESS.address,
  supportEmail: BUSINESS.supportEmail,
};

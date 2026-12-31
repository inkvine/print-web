/**
 * Whether this is the staging build (NEXT_PUBLIC_STAGE=staging): test data and
 * Flutterwave's test mode. It says so on every page and keeps search engines out.
 * Fixed at build time, like every NEXT_PUBLIC_ value.
 */
// A literal process.env read, so Next inlines it into browser code.
export const IS_STAGING = process.env.NEXT_PUBLIC_STAGE === "staging";

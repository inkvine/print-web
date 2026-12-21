/** Money as the API sends it: Decimals arrive as strings ("4500.00"). Older code, and carts
 *  saved by it, hold numbers. */
export type Amount = number | string;

/** The amount as a number, or null if it isn't one. */
export function parseAmount(value: Amount | null | undefined): number | null {
  if (value == null || value === "") return null;
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : null;
}

/** Whole kobo, so amounts add and compare without floating-point drift. */
export function toKobo(value: Amount | null | undefined): number {
  return Math.round((parseAmount(value) ?? 0) * 100);
}

export function formatPrice(amount: Amount, currency = "NGN"): string {
  const value = parseAmount(amount) ?? 0;
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return currency === "NGN"
      ? `₦${value.toFixed(2)}`
      : `${currency} ${value.toFixed(2)}`;
  }
}

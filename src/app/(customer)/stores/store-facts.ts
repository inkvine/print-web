/** How the storefront describes a store, the same on the book page and the home page. */

// A fixed zone, so the server and the browser agree on the month.
const SINCE = new Intl.DateTimeFormat("en-NG", {
  month: "short",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

/** "Since Mar 2025". */
export function storeSince(memberSince?: string | null): string | null {
  if (!memberSince) return null;
  const date = new Date(memberSince);
  return Number.isNaN(date.getTime()) ? null : `Since ${SINCE.format(date)}`;
}

export function ordersCompletedLabel(count: number): string | null {
  if (count <= 0) return null;
  return `${count.toLocaleString("en-NG")} ${count === 1 ? "order" : "orders"} completed`;
}

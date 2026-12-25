import type { StorePayout, StorePayoutStatus } from "@/lib/api/store-payouts";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const PAYOUT_STATUS: Record<StorePayoutStatus, { label: string; variant: BadgeVariant }> = {
  AWAITING_DELIVERY: { label: "Waiting for delivery", variant: "outline" },
  IN_WINDOW: { label: "Delivered", variant: "secondary" },
  DUE: { label: "Due", variant: "secondary" },
  DISPUTED: { label: "Problem reported", variant: "outline" },
  PAYING: { label: "Being paid", variant: "secondary" },
  PAID: { label: "Paid", variant: "default" },
  STUCK: { label: "Payment failed", variant: "destructive" },
  REFUNDED: { label: "Refunded to customer", variant: "outline" },
};

export function formatDay(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** When the money lands, or why it can't say yet. */
export function payoutWhen(payout: StorePayout): string {
  switch (payout.status) {
    case "AWAITING_DELIVERY":
      return payout.expectedAt
        ? `By ${formatDay(payout.expectedAt)} at the latest`
        : "4 days after delivery";
    case "IN_WINDOW":
      return payout.expectedAt ? formatDay(payout.expectedAt) : "4 days after delivery";
    case "DUE":
      return "On the next payout run";
    case "DISPUTED":
      return "Once the report is decided, within 3 days of it";
    case "PAYING":
      return "Sent; waiting for the bank";
    case "PAID":
      return payout.paidAt ? formatDay(payout.paidAt) : "Paid";
    case "STUCK":
      return "When the transfer goes through";
    case "REFUNDED":
      return "Not paid: the customer was refunded";
  }
}

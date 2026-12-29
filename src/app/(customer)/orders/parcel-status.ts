/**
 * Where each store's part of an order (a parcel) has got, in plain words, as the orders list and
 * an order's page say it (the identity canvas's Orders row). Every store sends its own parcel.
 */
import type { StoreOrder } from "@customer/api";

/** The steps of a parcel's progress line. */
export const PARCEL_STEPS = ["Paid", "Preparing", "Sent", "Arrived"] as const;

const LAGOS = "Africa/Lagos";

/** "28 December 2026". In Lagos time and one spelling, so the server and the browser agree. */
export function longDate(value: string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: LAGOS,
  });
}

/** "28 Dec", under a step of the progress line. */
export function shortDate(value: string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: LAGOS,
  });
}

/** "4 books", "1 book". */
export function books(count: number): string {
  return `${count} ${count === 1 ? "book" : "books"}`;
}

/** Where a parcel is, in a few words: the orders list, which knows only its status. */
export function parcelStatusWords(status: string, paid: boolean): string {
  if (!paid && status !== "CANCELLED") return "Waiting for payment";
  switch (status) {
    case "PLACED":
      return "Waiting for the store";
    case "CONFIRMED":
      return "Being prepared";
    case "SHIPPED":
      return "On its way";
    case "DELIVERED":
      return "Arrived";
    case "READY_FOR_PICKUP":
      return "Ready to collect";
    case "PICKED_UP":
      return "Collected";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "In progress";
  }
}

/** Due, and the store hasn't sent it. */
export function isLateUnsent(parcel: StoreOrder, now = new Date()): boolean {
  return (
    (parcel.status === "PLACED" || parcel.status === "CONFIRMED") &&
    !!parcel.fulfillBy &&
    new Date(parcel.fulfillBy) <= now
  );
}

export type ParcelView = {
  headline: string;
  /** What's happened and what's next, a sentence each. */
  detail: string[];
  /** The step it's at, on `PARCEL_STEPS`; null when the line says nothing (unpaid, cancelled). */
  step: number | null;
  /** A date under each step, where there is one. */
  dates: (string | null)[];
  /** "Sent 28 Dec with GIG · Tracking 1234": the tracking number apart, in typed letters. */
  sent: { line: string; tracking: string | null } | null;
};

/** A parcel as its order's page tells it. */
export function parcelView(
  parcel: StoreOrder,
  {
    paid,
    pickup,
    now = new Date(),
  }: { paid: boolean; pickup: boolean; now?: Date },
): ParcelView {
  const shipment = parcel.shipment;
  const due = parcel.fulfillBy ? longDate(parcel.fulfillBy) : null;
  const pastDue = !!parcel.fulfillBy && new Date(parcel.fulfillBy) <= now;
  const dates: (string | null)[] = [null, null, null, null];
  const view: ParcelView = {
    headline: "",
    detail: [],
    step: null,
    dates,
    sent: null,
  };

  if (parcel.status === "CANCELLED") {
    view.headline = "Cancelled";
    view.detail.push(
      parcel.refundStatus === "SENT"
        ? "Refunded. It can take a few days to reach your account."
        : parcel.refundStatus === "PENDING"
          ? "Your refund is being processed."
          : paid
            ? "Nothing more to do."
            : "No payment was taken.",
    );
    return view;
  }

  if (!paid) {
    view.headline = "Waiting for payment";
    view.detail.push(`It goes to the store once you've paid.`);
    return view;
  }

  if (shipment?.shippedAt) dates[2] = shortDate(shipment.shippedAt);
  if (shipment?.deliveredAt) dates[3] = shortDate(shipment.deliveredAt);
  else if (parcel.fulfillBy)
    dates[3] = `${pastDue ? "Was due" : "By"} ${shortDate(parcel.fulfillBy)}`;

  switch (parcel.status) {
    case "PLACED":
    case "CONFIRMED":
      view.step = parcel.status === "PLACED" ? 0 : 1;
      if (isLateUnsent(parcel, now)) {
        view.headline = pickup ? "Late: not ready yet" : "Late: not sent yet";
        view.detail.push(`It was due by ${due}.`);
        view.detail.push(
          pickup
            ? "Collected it already? Tell us. If not, you can cancel it and be refunded."
            : "Got it already? Tell us. If not, you can cancel it and be refunded.",
        );
      } else {
        view.headline =
          parcel.status === "PLACED"
            ? "Waiting for the store"
            : "Being prepared";
        if (due)
          view.detail.push(
            pickup ? `Ready to collect by ${due}.` : `Expected by ${due}.`,
          );
      }
      break;
    case "READY_FOR_PICKUP":
      view.step = 2;
      view.headline = "Ready to collect";
      break;
    case "SHIPPED":
      view.step = 2;
      view.headline = "On its way";
      if (shipment?.shippedAt) {
        view.sent = {
          line: shipment.carrier
            ? `Sent ${longDate(shipment.shippedAt)} with ${shipment.carrier}`
            : `Sent ${longDate(shipment.shippedAt)}`,
          tracking: shipment.trackingReference ?? null,
        };
      }
      if (pastDue)
        view.detail.push(
          `It was due by ${due}. If it hasn't arrived, report it.`,
        );
      else if (due) view.detail.push(`Expected by ${due}.`);
      if (parcel.deliverBy) {
        view.detail.push(
          `If nobody marks it delivered, it counts as delivered on ${longDate(parcel.deliverBy)}.`,
        );
      }
      break;
    case "DELIVERED":
    case "PICKED_UP":
      view.step = 3;
      view.headline = shipment?.deliveredAt
        ? `${pickup ? "Collected" : "Arrived"} ${longDate(shipment.deliveredAt)}`
        : pickup
          ? "Collected"
          : "Arrived";
      if (shipment?.deliveredConfirmedBy === "CUSTOMER") {
        view.detail.push("You confirmed it arrived.");
      } else if (shipment?.deliveredConfirmedBy === "SELLER") {
        view.detail.push(`${parcel.storeName} marked it delivered.`);
      } else if (shipment?.deliveredConfirmedBy === "SYSTEM") {
        view.detail.push("It now counts as delivered.");
      }
      break;
    default:
      view.headline = "In progress";
  }
  return view;
}

/** "One parcel is on its way; one has arrived." for an order with several, or null. */
export function parcelsSummary(
  parcels: StoreOrder[],
  paid: boolean,
): string | null {
  if (parcels.length < 2 || !paid) return null;
  const counts = new Map<string, number>();
  for (const parcel of parcels) {
    const words = parcelStatusWords(parcel.status, paid).toLowerCase();
    counts.set(words, (counts.get(words) ?? 0) + 1);
  }
  const parts = [...counts].map(([words, count]) => `${count} ${words}`);
  return `${parcels.length} parcels: ${parts.join(", ")}.`;
}

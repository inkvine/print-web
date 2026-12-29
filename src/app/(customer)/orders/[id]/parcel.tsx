import type { ReactNode } from "react";
import Link from "next/link";
import { Truck } from "lucide-react";
import { BookCoverFallback } from "@/components/books/book-cover-fallback";
import { BUYER_PROTECTION } from "@/content/buyer-protection";
import { DISPUTE_REASON_LABELS } from "@/lib/customer-order-display";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { OrderDispute, OrderItem, StoreOrder } from "@customer/api";
import { STAMP_TILTS, Stamp, sheetShape, tintFor } from "../../brand";
import { books, isLateUnsent, longDate, parcelView } from "../parcel-status";
import { OrderOpenDisputeButton } from "./order-open-dispute-button";
import { CancelLateButton, ConfirmDeliveryButton } from "./parcel-actions";
import { ParcelTrack } from "./parcel-track";

/**
 * One store's part of an order: where it is in plain words and on its progress line, its books
 * and delivery fee, what the customer can do now, the buying promise that applies right then,
 * and any problem they reported with it.
 */
export function Parcel({
  orderId,
  parcel,
  items,
  disputes,
  paid,
  pickup,
  currency,
  tilt,
}: {
  orderId: string;
  parcel: StoreOrder;
  items: OrderItem[];
  disputes: OrderDispute[];
  paid: boolean;
  pickup: boolean;
  currency: string;
  tilt?: number;
}) {
  const view = parcelView(parcel, { paid, pickup });
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const late = paid && isLateUnsent(parcel);
  const open = disputes.find((dispute) => dispute.disputeStatus === "OPEN");
  const reportable = items.filter((item) => item.disputeReasons.length > 0);
  const fee = Number(parcel.deliveryFeeAmount ?? 0);
  const unsent =
    paid && (parcel.status === "PLACED" || parcel.status === "CONFIRMED");
  const headingId = `parcel-${parcel.id}`;

  return (
    <section
      className={cn(
        "sheet flex flex-col gap-3.5 px-4 pb-5 pt-4 sm:px-6",
        sheetShape(parcel.id),
      )}
      aria-labelledby={headingId}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-[15px]">
          <span className="text-muted-foreground">From </span>
          <Link
            href={`/stores/${parcel.storeId}`}
            className="font-bold underline-offset-4 hover:underline"
          >
            {parcel.storeName}
          </Link>
        </p>
        <span className="typed-caption">Parcel · {books(count)}</span>
      </div>

      <div className="space-y-1">
        <h2
          id={headingId}
          className="text-[22px] font-bold leading-tight tracking-[-0.01em]"
        >
          {open ? "Problem reported" : view.headline}
        </h2>
        {view.detail.map((line) => (
          <p key={line} className="text-sm leading-snug text-muted-foreground">
            {line}
          </p>
        ))}
      </div>

      {view.step != null ? (
        <ParcelTrack step={view.step} dates={view.dates} />
      ) : null}

      <ul className="border-t border-[var(--edge)]">
        {items.map((item, index) => (
          <ParcelBook
            key={item.id}
            item={item}
            currency={currency}
            last={index === items.length - 1}
          />
        ))}
      </ul>

      <p className="flex items-start gap-1.5 text-sm">
        <Truck
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span>
          {pickup
            ? "Collect from the store"
            : `Delivery ${fee > 0 ? formatPrice(fee, currency) : "free"}`}
        </span>
      </p>

      {view.sent ? (
        <p className="text-sm">
          {view.sent.line}
          {view.sent.tracking ? (
            <>
              {" "}
              · Tracking{" "}
              <span className="font-typed">{view.sent.tracking}</span>
            </>
          ) : null}
        </p>
      ) : null}

      {parcel.canConfirmDelivery || late ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          {parcel.canConfirmDelivery ? (
            <ConfirmDeliveryButton
              orderId={orderId}
              storeOrderId={parcel.id}
              storeName={parcel.storeName}
              pickup={pickup}
            />
          ) : null}
          {late ? (
            <CancelLateButton
              orderId={orderId}
              storeOrderId={parcel.id}
              storeName={parcel.storeName}
            />
          ) : parcel.canConfirmDelivery ? (
            <p className="text-sm">
              <strong>Got it?</strong>{" "}
              <span className="text-muted-foreground">
                Tell us, so the store is paid sooner.
              </span>
            </p>
          ) : null}
        </div>
      ) : null}

      {unsent && parcel.autoCancelAt ? (
        <PromiseNote stamp="7 days" tilt={tilt}>
          {BUYER_PROTECTION.sentInSevenDays} If it isn&apos;t{" "}
          {pickup ? "ready" : "sent"} by {longDate(parcel.autoCancelAt)}, we
          cancel it and refund you.
        </PromiseNote>
      ) : null}

      {reportable.length > 0 ? (
        parcel.status === "DELIVERED" || parcel.status === "PICKED_UP" ? (
          <PromiseNote stamp="4 days" tilt={tilt}>
            {BUYER_PROTECTION.reportProblems}
            <br />
            <ReportButton
              orderId={orderId}
              storeName={parcel.storeName}
              items={reportable}
            />
          </PromiseNote>
        ) : (
          <p className="border-t border-dashed border-[var(--rule-soft)] pt-3 text-sm">
            Not arrived?{" "}
            <ReportButton
              orderId={orderId}
              storeName={parcel.storeName}
              items={reportable}
            />
          </p>
        )
      ) : null}

      {disputes.map((dispute) => (
        <ParcelDispute key={dispute.id} dispute={dispute} />
      ))}
    </section>
  );
}

function ReportButton({
  orderId,
  storeName,
  items,
}: {
  orderId: string;
  storeName: string;
  items: OrderItem[];
}) {
  return (
    <OrderOpenDisputeButton
      orderId={orderId}
      storeName={storeName}
      items={items.map((item) => ({
        id: item.id,
        bookTitle: item.bookTitle,
        bookCover: item.image,
        authorNames: item.authorNames,
        reasons: item.disputeReasons,
      }))}
    />
  );
}

/** A buying promise, stamped, with what it means for this parcel. */
function PromiseNote({
  stamp,
  tilt,
  children,
}: {
  stamp: string;
  tilt?: number;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 border-t border-dashed border-[var(--rule-soft)] pt-3">
      <Stamp
        size="fact"
        tilt={tilt ?? STAMP_TILTS[0]}
        className="justify-self-start"
      >
        {stamp}
      </Stamp>
      <p className="text-sm leading-snug">{children}</p>
    </div>
  );
}

function ParcelBook({
  item,
  currency,
  last,
}: {
  item: OrderItem;
  currency: string;
  last: boolean;
}) {
  const unit = Number(item.unitPrice);
  return (
    <li
      className={cn(
        "grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-x-4 py-2.5",
        !last && "border-b border-dashed border-[var(--rule-soft)]",
      )}
    >
      <div
        className={cn(
          "cover aspect-[2/3] w-12",
          !item.image && tintFor(item.bookTitle),
        )}
      >
        {item.image ? (
          <img src={item.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <BookCoverFallback />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[15px] font-bold leading-snug">{item.bookTitle}</p>
        <p className="text-[13px] text-muted-foreground">
          {item.authorNames.length > 0
            ? `${item.authorNames.join(", ")} · `
            : ""}
          × {item.quantity}
        </p>
      </div>
      <div className="text-right">
        <p className="whitespace-nowrap font-bold tabular-nums">
          {formatPrice(unit * item.quantity, currency)}
        </p>
        {item.quantity > 1 ? (
          <p className="whitespace-nowrap text-[13px] text-muted-foreground">
            {formatPrice(unit, currency)} each
          </p>
        ) : null}
      </div>
    </li>
  );
}

/** A problem the customer reported with this parcel: in ochre while it's open, then what was
 *  decided and why, as they were emailed it. */
function ParcelDispute({ dispute }: { dispute: OrderDispute }) {
  const reason = DISPUTE_REASON_LABELS[dispute.reason];
  if (dispute.disputeStatus === "OPEN") {
    return (
      <div className="notice flex flex-col gap-1.5 px-4 py-3.5" role="status">
        <p className="typed-caption text-foreground">
          You reported · {longDate(dispute.createdAt)}
        </p>
        <p className="font-bold">{reason}</p>
        {dispute.details ? (
          <p className="whitespace-pre-wrap text-sm">
            &ldquo;{dispute.details}&rdquo;
          </p>
        ) : null}
        <p className="text-sm leading-snug">
          We decide within 3 days of your report. If we haven&apos;t by then,
          you&apos;re refunded. The store isn&apos;t paid while we look into it.
        </p>
      </div>
    );
  }
  const refunded = dispute.disputeStatus === "RESOLVED_REFUND";
  return (
    <div className="flex flex-col gap-1.5 border-t border-dashed border-[var(--rule-soft)] pt-3">
      <p className="typed-caption">
        You reported: {reason}
        {dispute.resolvedAt ? ` · Decided ${longDate(dispute.resolvedAt)}` : ""}
      </p>
      <p className="font-bold">
        {refunded
          ? "In your favour: you're refunded and keep the books."
          : "Not refunded."}
      </p>
      {dispute.resolutionNote ? (
        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
          Why: {dispute.resolutionNote}
        </p>
      ) : null}
    </div>
  );
}

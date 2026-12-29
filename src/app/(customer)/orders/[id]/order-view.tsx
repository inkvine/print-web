import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, Clock, MapPin, Phone, RotateCcw } from "lucide-react";
import { POLICY_PATHS } from "@/content/policies";
import { formatAddressLine } from "@/lib/api/address";
import { formatPrice } from "@/lib/format-price";
import { canCustomerCancelOrder } from "@/lib/order-status";
import type {
  OrderDetail,
  OrderDispute,
  OrderFulfillmentAddress,
} from "@customer/api";
import { STAMP_TILTS } from "../../brand";
import {
  LINK,
  SummaryRow,
  SummarySheet,
  SummaryTotal,
} from "../../cart/cart-parts";
import { books, longDate, parcelsSummary } from "../parcel-status";
import { OrderCancelButton } from "./order-cancel-button";
import { OrderPaymentPanel } from "./order-payment-panel";
import { Parcel } from "./parcel";

/**
 * One order: each store's parcel with where it is and what can be done now, and beside them
 * the sums, the payment and where it's going. Unpaid, it opens on paying.
 */
export function OrderView({
  order,
  disputes,
}: {
  order: OrderDetail;
  disputes: OrderDispute[];
}) {
  const parcels = order.storeOrders ?? [];
  const paid = order.paymentStatus !== "PENDING";
  const pickup = order.fulfillmentAddress?.fulfillmentType === "PICKUP";
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const itemsTotal = order.items.reduce(
    (sum, item) => sum + Number(item.unitPrice) * item.quantity,
    0,
  );
  const from =
    parcels.length === 1 ? parcels[0]!.storeName : `${parcels.length} stores`;
  const progress = parcelsSummary(parcels, paid);

  return (
    <div className="storefront-paper min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6">
        <nav aria-label="Breadcrumb" className="typed-label typed-small">
          <ol className="flex min-w-0 flex-wrap items-baseline gap-1.5">
            <li>
              <Link
                href="/orders"
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                Your orders
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="min-w-0 truncate normal-case tracking-normal text-foreground">
              <span aria-current="page" className="font-typed">
                {order.reference}
              </span>
            </li>
          </ol>
        </nav>
        <h1 className="mt-3 text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
          Your order
        </h1>
        <p className="mt-2 text-muted-foreground md:text-[17px]">
          Placed {longDate(order.createdAt)} · {books(count)} from {from}.
          {progress ? ` ${progress}` : ""}
        </p>

        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="flex flex-col gap-5">
            <Suspense fallback={null}>
              <OrderPaymentPanel
                orderId={order.id}
                orderStatus={order.status}
                paymentStatus={order.paymentStatus}
                totalAmount={Number(order.totalAmount)}
                currency={order.currency}
                sendsTo={
                  parcels.length === 1 ? parcels[0]!.storeName : "Each store"
                }
              />
            </Suspense>
            {parcels.map((parcel, index) => (
              <Parcel
                key={parcel.id}
                orderId={order.id}
                parcel={parcel}
                items={order.items.filter(
                  (item) => item.storeOrderId === parcel.id,
                )}
                disputes={disputes.filter(
                  (dispute) => dispute.storeOrderId === parcel.id,
                )}
                paid={paid}
                pickup={pickup}
                currency={order.currency}
                tilt={STAMP_TILTS[index % STAMP_TILTS.length]}
              />
            ))}
          </div>

          <SummarySheet>
            <dl className="flex flex-col gap-2.5">
              <SummaryRow
                label={`Books (${count})`}
                value={formatPrice(itemsTotal, order.currency)}
              />
              {pickup
                ? null
                : parcels.map((parcel) => {
                    const fee = Number(parcel.deliveryFeeAmount ?? 0);
                    return (
                      <SummaryRow
                        key={parcel.id}
                        label={
                          parcels.length > 1
                            ? `Delivery from ${parcel.storeName}`
                            : "Delivery"
                        }
                        value={
                          fee > 0 ? formatPrice(fee, order.currency) : "Free"
                        }
                      />
                    );
                  })}
              <SummaryTotal
                value={formatPrice(Number(order.totalAmount), order.currency)}
              />
            </dl>
            <PaymentLine status={order.paymentStatus} />
            {order.fulfillmentAddress ? (
              <DeliverTo address={order.fulfillmentAddress} pickup={pickup} />
            ) : null}
            {canCustomerCancelOrder(order.status) ? (
              <div className="flex flex-col gap-2 border-t border-dashed border-[var(--rule-soft)] pt-3.5">
                <OrderCancelButton
                  orderId={order.id}
                  status={order.status}
                  paymentStatus={order.paymentStatus}
                  className="w-full"
                />
                <p className="text-[13px] text-muted-foreground">
                  Free until a store sends its books.
                </p>
              </div>
            ) : null}
            <p className="pb-3 text-sm">
              <Link href={POLICY_PATHS.howItWorks} className={LINK}>
                How buying works
              </Link>
            </p>
          </SummarySheet>
        </div>
      </div>
    </div>
  );
}

function PaymentLine({ status }: { status: OrderDetail["paymentStatus"] }) {
  const [Icon, words] =
    status === "PAID"
      ? [CircleCheck, "Paid on Flutterwave"]
      : status === "REFUNDED"
        ? [RotateCcw, "Refunded"]
        : status === "PARTIALLY_REFUNDED"
          ? [RotateCcw, "Paid on Flutterwave; part refunded"]
          : [Clock, "Not paid yet"];
  return (
    <p className="flex items-center gap-2 text-sm">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      {words}
    </p>
  );
}

function DeliverTo({
  address,
  pickup,
}: {
  address: OrderFulfillmentAddress;
  pickup: boolean;
}) {
  const label = address.addressLabel?.trim();
  return (
    <div className="flex flex-col gap-1.5 border-t border-dashed border-[var(--rule-soft)] pt-3.5 text-[15px]">
      <p className="typed-caption">{pickup ? "Collect from" : "Deliver to"}</p>
      <p>
        <span className="font-bold">{label || address.recipientName}</span>
        {label && address.recipientName ? (
          <span className="text-muted-foreground">
            {" "}
            · {address.recipientName}
          </span>
        ) : null}
      </p>
      <p className="flex gap-2">
        <MapPin
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span>
          {formatAddressLine(address)}
          {address.countryCode && address.countryCode !== "NG"
            ? `, ${address.countryCode}`
            : ""}
        </span>
      </p>
      {address.phoneNumber ? (
        <p className="flex gap-2">
          <Phone
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <span>{address.phoneNumber}</span>
        </p>
      ) : null}
    </div>
  );
}

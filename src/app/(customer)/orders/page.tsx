import type { Metadata } from "next";
import { OrderHistoryList } from "./order-history-list";

export const metadata: Metadata = {
  title: "Your orders",
  robots: { index: false },
};

export default function CustomerOrdersPage() {
  return (
    <div className="storefront-paper min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-6 md:pt-10">
        <div className="max-w-[920px] space-y-2">
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.02em]">
            Your orders
          </h1>
          <p className="text-muted-foreground md:text-[17px]">
            Each store sends its own parcel. Here&apos;s where every one is.
          </p>
        </div>
        <div className="mt-7 max-w-[920px]">
          <OrderHistoryList />
        </div>
      </div>
    </div>
  );
}

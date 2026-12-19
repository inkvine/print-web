"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { readStoreReadiness, type StoreReadiness } from "@/lib/api/store";
import { storeReadinessKeys } from "@/lib/api/query-keys";
import { useIsOwner, usePrivilege, useStoreId } from "@/lib/auth/context";
import { BUSINESS } from "@/lib/business";
import type { BaseResponse } from "@/lib/model";

/** Whether customers can see the session's store, shared by the seller banners. */
export function useStoreReadiness() {
  const storeId = useStoreId();
  return useQuery({
    queryKey: storeReadinessKeys.current,
    queryFn: () => apiFetch<BaseResponse<StoreReadiness>>(readStoreReadiness()),
    enabled: storeId != null,
    select: (response) => response.data,
  });
}

const linkClass = "font-medium underline underline-offset-4";

/**
 * Shown on every seller page while customers can't see the store's books: book pages
 * only list stores that can take payment and deliver (every order is delivered; there's
 * no pickup for now). Nothing fails on the seller's side otherwise, so without it their
 * books would just quietly not show.
 */
export function StoreVisibilityBanner() {
  const pathname = usePathname();
  const onDeliveryPage = pathname === "/delivery" || pathname.startsWith("/delivery/");
  const readiness = useStoreReadiness();
  const isOwner = useIsOwner();
  const canManage = usePrivilege("UPDATE_STORE");

  const data = readiness.data;
  if (!data || data.listable) return null;

  const steps = data.missing.map((step) => {
    switch (step) {
      case "STORE_INACTIVE":
        return (
          <li key={step}>
            Your store is inactive. Contact{" "}
            <a href={`mailto:${BUSINESS.supportEmail}`} className={linkClass}>
              {BUSINESS.supportEmail}
            </a>
            .
          </li>
        );
      case "VERIFY_BUSINESS":
        return (
          <li key={step}>
            {data.verificationStatus === "PENDING" ? (
              "Business verification in progress."
            ) : isOwner ? (
              <Link href="/account#business" className={linkClass}>
                Verify your business
              </Link>
            ) : (
              "The owner verifies the business."
            )}
          </li>
        );
      case "PAYOUT_ACCOUNT":
        return (
          <li key={step}>
            {isOwner ? (
              <Link href="/account#payouts" className={linkClass}>
                Add a payout account
              </Link>
            ) : (
              "The owner adds a payout account."
            )}
          </li>
        );
      case "DELIVERY":
        return (
          <li key={step}>
            {!canManage ? (
              "The owner sets delivery fees."
            ) : onDeliveryPage ? (
              "Set your delivery fees on this page."
            ) : (
              <Link href="/delivery" className={linkClass}>
                Set delivery fees
              </Link>
            )}
          </li>
        );
    }
  });

  return (
    <div
      role="status"
      className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
    >
      <p className="font-medium">Customers can&apos;t see your books yet.</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">{steps}</ul>
    </div>
  );
}

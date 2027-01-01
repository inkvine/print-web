"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import {
  cancelUnrecognizedPayoutAccount,
  type CancelledPayoutAccount,
} from "@/lib/api/payout-account";
import type { BaseResponse } from "@/lib/model";
import { VineSheet } from "@/app/(auth)/vine-sheet";

const TAG_BUTTON = "worn-btn min-h-12 w-full text-base font-bold";
/** The error red, ringed in paper so its edge shows on the deep sage. */
const DANGER_BUTTON = `${TAG_BUTTON} bg-[#8f2a3a] text-[var(--sheet)] shadow-[0_0_0_2px_var(--ground)] hover:bg-[#7d2433]`;

/**
 * Where the link in the "payout account added" email lands. No session needed: the
 * owner may be signed out, or locked out by whoever made the change. Cancelling only
 * happens on the button, never on load, so mail scanners that open links can't
 * trigger it.
 */
function CancelPayoutChangeContent() {
  const token = useSearchParams().get("token") ?? "";

  const cancel = useMutation({
    mutationFn: async () => {
      const request = cancelUnrecognizedPayoutAccount(token);
      const response = await apiFetch<BaseResponse<CancelledPayoutAccount>>(request.endpoint, {
        method: request.method,
        body: request.body,
        silentStatuses: [404, 409],
      });
      // Silent statuses come back as null.
      if (!response) throw new ApiError("This link can't be used", { status: 404 });
      return response.data;
    },
  });

  if (!token) {
    return (
      <VineSheet title={"This link can't be used"}>
        <p className="leading-normal">It&apos;s incomplete. Open it again from the email.</p>
      </VineSheet>
    );
  }

  if (cancel.isSuccess) {
    const account = cancel.data;
    return (
      <VineSheet title="Account cancelled">
        <p className="leading-normal">
          The account ending {account.accountNumberLast4} in the name {account.accountName}
          {account.storeName ? `, for ${account.storeName},` : ""} won&apos;t be paid into.
          We&apos;ve signed you out everywhere.
        </p>
        <p className="leading-normal">Someone else may know your password. Choose a new one now.</p>
        <Button asChild className={TAG_BUTTON}>
          <Link href="/forgot-password">Choose a new password</Link>
        </Button>
      </VineSheet>
    );
  }

  if (cancel.isError) {
    return (
      <VineSheet title={"This link can't be used"}>
        <p className="leading-normal">
          It may be wrong, or the account is already in use, or was replaced, rejected or
          stopped. Choose a new password, then sign in to check your payout accounts.
        </p>
        <Button asChild className={TAG_BUTTON}>
          <Link href="/forgot-password">Choose a new password</Link>
        </Button>
      </VineSheet>
    );
  }

  return (
    <VineSheet
      title={"Didn't add this payout account?"}
      footer={
        <p className="text-sm text-muted-foreground">Did add it? Nothing to do. Close this page.</p>
      }
    >
      <p className="leading-normal">
        Cancel it and it&apos;s never paid into. Your payouts keep going where they go now.
      </p>
      <p className="leading-normal">
        We&apos;ll also sign you out everywhere, so you can choose a new password.
      </p>
      <Button
        variant="destructive"
        className={DANGER_BUTTON}
        disabled={cancel.isPending}
        onClick={() => cancel.mutate()}
      >
        {cancel.isPending ? "Cancelling…" : "Cancel this account"}
      </Button>
    </VineSheet>
  );
}

export default function CancelPayoutChangePage() {
  return (
    <Suspense>
      <CancelPayoutChangeContent />
    </Suspense>
  );
}

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError, apiFetch } from "@/lib/api";
import {
  cancelUnrecognizedPayoutAccount,
  type CancelledPayoutAccount,
} from "@/lib/api/payout-account";
import type { BaseResponse } from "@/lib/model";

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
      <Message title="This link can't be used">
        It&apos;s incomplete. Open it again from the email.
      </Message>
    );
  }

  if (cancel.isSuccess) {
    const account = cancel.data;
    return (
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Account cancelled</CardTitle>
          <CardDescription>
            The account ending {account.accountNumberLast4} in the name {account.accountName}
            {account.storeName ? `, for ${account.storeName},` : ""} won&apos;t be paid into.
            We&apos;ve signed you out everywhere.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-center text-sm">
          <p>Someone else may know your password. Reset it now.</p>
          <Button asChild className="w-full">
            <Link href="/forgot-password">Reset your password</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (cancel.isError) {
    return (
      <Message title="This link can't be used">
        It may be wrong, or the account is already in use, or was replaced, rejected or
        stopped. Reset your password, then sign in to check your payout accounts.
      </Message>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Didn&apos;t add this payout account?</CardTitle>
        <CardDescription>
          Cancel it and it&apos;s never paid into; your payouts keep going where they go
          now. We&apos;ll also sign you out everywhere, so you can reset your password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          className="w-full"
          variant="destructive"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate()}
        >
          {cancel.isPending ? "Cancelling…" : "Cancel this account"}
        </Button>
      </CardContent>
    </Card>
  );
}

function Message({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">{title}</CardTitle>
        {children ? <CardDescription>{children}</CardDescription> : null}
      </CardHeader>
    </Card>
  );
}

export default function CancelPayoutChangePage() {
  return (
    <Suspense>
      <CancelPayoutChangeContent />
    </Suspense>
  );
}

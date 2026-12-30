"use client";

import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResetPasswordForm } from "@/app/(auth)/reset-password/form";
import { useResetLink } from "@/app/(auth)/reset-password/use-reset-link";

const REFUSED = {
  expired: "This link has expired. Links work for an hour; ask for a new one.",
  used: "This link has already been used. Ask for a new one if you need it.",
  broken:
    "This link doesn't work. Open it straight from the email, or ask for a new one.",
} as const;

function Checking() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Checking your link</CardTitle>
        <CardDescription>Please wait…</CardDescription>
      </CardHeader>
    </Card>
  );
}

function ResetPassword() {
  const link = useResetLink();
  if (link.state === "checking") return <Checking />;
  if (link.state !== "ready") {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Can&apos;t use this link</CardTitle>
          <CardDescription>{REFUSED[link.state]}</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Choose a new password</CardTitle>
      </CardHeader>
      <CardContent>
        <ResetPasswordForm token={link.token} />
      </CardContent>
    </Card>
  );
}

/** The store's side of a reset link, in the store app's plain look. */
export default function SellerResetPasswordPage() {
  return (
    <Suspense fallback={<Checking />}>
      <ResetPassword />
    </Suspense>
  );
}

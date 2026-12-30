"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ReaderCard } from "../reader-card";
import { ResetPasswordForm } from "./form";
import { useResetLink } from "./use-reset-link";

const REFUSED = {
  expired: {
    title: "This link has expired",
    body: "Links to choose a new password work for an hour. Send yourself a new one.",
  },
  used: {
    title: "This link has been used",
    body: "Each link works once. If you didn't choose a new password with it, send yourself a new one.",
  },
  broken: {
    title: "This link doesn't work",
    body: "It may be cut short or mistyped. Open it straight from the email, or send yourself a new one.",
  },
} as const;

function ResetPassword() {
  const link = useResetLink();

  if (link.state === "checking") {
    return (
      <ReaderCard title="Checking your link…" tilt={-0.6}>
        <p className="text-muted-foreground">This takes a moment.</p>
      </ReaderCard>
    );
  }

  if (link.state !== "ready") {
    const refused = REFUSED[link.state];
    return (
      <ReaderCard
        title={refused.title}
        tilt={0.7}
        footer={<Link href="/login">Back to sign in</Link>}
      >
        <p className="leading-normal">{refused.body}</p>
        <Button
          asChild
          className="worn-btn min-h-12 w-full text-base font-bold"
        >
          <Link href="/forgot-password">Send a new link</Link>
        </Button>
      </ReaderCard>
    );
  }

  return (
    <ReaderCard title="Choose a new password" tilt={-0.6}>
      <ResetPasswordForm token={link.token} />
    </ReaderCard>
  );
}

/** From the email's link: check it, then a new password, typed twice. */
export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <ReaderCard title="Checking your link…" tilt={-0.6}>
          <p className="text-muted-foreground">This takes a moment.</p>
        </ReaderCard>
      }
    >
      <ResetPassword />
    </Suspense>
  );
}

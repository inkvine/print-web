"use client";

import { useState } from "react";
import Link from "next/link";
import { ReaderCard } from "../reader-card";
import { ForgotPasswordForm } from "./form";

/** One field, then what happens next: the same words whether or not there's an account for
 *  the email, so nobody can use the page to test which emails have one. */
export function ForgotPasswordFlow() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return (
      <ReaderCard
        title="Check your email"
        stamp="Sent"
        tilt={1}
        footer={<Link href="/login">Back to sign in</Link>}
      >
        <p className="leading-normal">
          If there&apos;s an account for{" "}
          <strong className="break-all">{sentTo}</strong>, a link to choose a
          new password is on its way. It works for an hour.
        </p>
        <p className="text-sm leading-normal text-muted-foreground">
          Nothing after a few minutes? Check your spam folder, or{" "}
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="font-bold text-foreground underline decoration-[1.5px] underline-offset-4"
          >
            send it again
          </button>
          .
        </p>
      </ReaderCard>
    );
  }

  return (
    <ReaderCard
      title="Forgot your password?"
      tilt={-0.8}
      footer={
        <p>
          Remembered it? <Link href="/login">Sign in</Link>
        </p>
      }
    >
      <p className="-mt-1.5 leading-normal text-muted-foreground">
        Enter your email and we&apos;ll send a link to choose a new one.
      </p>
      <ForgotPasswordForm onSent={setSentTo} />
    </ReaderCard>
  );
}

"use client";

import { useState } from "react";
import { LoginForm } from "@/app/(auth)/login/form";
import { SignedOutNotice, TypedNote } from "@/app/(auth)/sign-in-notes";
import { BRAND } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import { VineSheet } from "@/app/(auth)/vine-sheet";

/** Why they're signing in, said once, when the link says. */
function Note({ reason }: { reason?: string }) {
  if (reason === "session_expired") return <SignedOutNotice />;
  if (reason === "password_reset") {
    return <TypedNote>Your new password is saved. Sign in with it.</TypedNote>;
  }
  if (reason === "handoff_failed") {
    return (
      <p className="notice px-3 py-2.5 text-sm leading-snug">
        That store link has expired. Enter the store again from admin.
      </p>
    );
  }
  return null;
}

/** Signing in to a store, on the tag. Someone in more than one store then picks one, and the
 *  tag's title says so. */
export function StoreSignIn({
  reason,
  redirect,
  invite,
}: {
  reason?: string;
  redirect?: string;
  invite: string | null;
}) {
  const [choosing, setChoosing] = useState(false);

  return (
    <VineSheet
      title={choosing ? "Which store?" : "Sign in to your store"}
      footer={
        choosing ? undefined : (
          <p className="text-sm">
            Want to start selling?{" "}
            <a href={sectionUrl("customer", "/account")}>Open a store from your account</a>
          </p>
        )
      }
    >
      {choosing ? null : (
        <>
          <Note reason={reason} />
          <p className="-mt-1.5 leading-normal text-muted-foreground">
            {invite
              ? "Sign in to accept the invitation and open the store."
              : `Use your ${BRAND} email and password.`}
          </p>
        </>
      )}
      <LoginForm
        section="seller"
        reason={reason}
        redirect={redirect}
        inviteToken={invite}
        forgotPasswordHref="/forgot-password"
        onChoosingStore={setChoosing}
      />
    </VineSheet>
  );
}

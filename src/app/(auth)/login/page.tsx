import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import { ReaderCard } from "../reader-card";
import { SignedOutNotice, TypedNote } from "../sign-in-notes";
import { safeRedirect } from "@/lib/auth/safe-redirect";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Sign in" };

/** Why they're signing in, said once, when the link says. */
function Note({
  reason,
  returnTo,
}: {
  reason?: string;
  returnTo: string | null;
}) {
  if (reason === "session_expired") return <SignedOutNotice />;
  if (reason === "password_reset") {
    return <TypedNote>Your new password is saved. Sign in with it.</TypedNote>;
  }
  if (returnTo?.startsWith("/checkout")) {
    return <TypedNote>Your cart is kept. Sign in to check out.</TypedNote>;
  }
  return null;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; redirect?: string }>;
}) {
  const { reason, redirect } = await searchParams;
  const returnTo = safeRedirect(redirect);
  const register = returnTo
    ? `/register?redirect=${encodeURIComponent(returnTo)}`
    : "/register";

  return (
    <ReaderCard
      title="Sign in"
      pocket
      tilt={-1.1}
      footer={
        <>
          <p>
            New to {BRAND}? <Link href={register}>Create an account</Link>
          </p>
          <p className="text-sm text-muted-foreground">
            Selling on {BRAND}?{" "}
            <a href={sectionUrl("seller", "/login")}>Sign in to your store</a>
          </p>
        </>
      }
    >
      <Note reason={reason} returnTo={returnTo} />
      <LoginForm
        section="customer"
        reason={reason}
        redirect={redirect}
        forgotPasswordHref="/forgot-password"
      />
    </ReaderCard>
  );
}

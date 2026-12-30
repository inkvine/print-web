import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import { ReaderCard } from "../reader-card";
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
  if (reason === "session_expired") {
    return (
      <p className="notice px-3 py-2.5 text-sm leading-snug">
        <strong>You were signed out</strong> after a while away. Sign in again
        to carry on.
      </p>
    );
  }
  if (reason === "password_reset") {
    return (
      <p className="font-typed text-[13px] tracking-[0.04em]">
        Your new password is saved. Sign in with it.
      </p>
    );
  }
  if (returnTo?.startsWith("/checkout")) {
    return (
      <p className="font-typed text-[13px] tracking-[0.04em]">
        Your cart is kept. Sign in to check out.
      </p>
    );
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

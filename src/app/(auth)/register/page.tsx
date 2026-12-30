import type { Metadata } from "next";
import Link from "next/link";
import { safeRedirect } from "@/lib/auth/safe-redirect";
import { RegisterForm } from "./form";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;
  const returnTo = safeRedirect(redirect);
  const signIn = returnTo
    ? `/login?redirect=${encodeURIComponent(returnTo)}`
    : "/login";

  return (
    <RegisterForm
      returnTo={returnTo}
      footer={
        <p>
          Already have an account? <Link href={signIn}>Sign in</Link>
        </p>
      }
    />
  );
}

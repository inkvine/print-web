import type { ReactNode } from "react";
import type { Metadata } from "next";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { BRAND } from "@/lib/business";
import { BackOffice } from "@/app/(auth)/back-office";
import { SignInSurface } from "@/app/(auth)/sign-in-surface";

export const metadata: Metadata = { title: { absolute: `${BRAND} Admin` } };

/** The staff sign-in pages: the back of the uli wall, with each form on a staff pass. */
export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="admin">
      <SignInSurface surface="back-office">
        <BackOffice>{children}</BackOffice>
      </SignInSurface>
    </SectionAuthProvider>
  );
}

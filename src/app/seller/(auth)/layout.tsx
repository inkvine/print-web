import type { ReactNode } from "react";
import type { Metadata } from "next";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { sectionUrl } from "@/lib/sections";
import { POLICY_PATHS } from "@/content/policies";
import { BRAND } from "@/lib/business";
import { VineWall } from "@/app/(auth)/vine-wall";
import { SignInSurface } from "@/app/(auth)/sign-in-surface";

export const metadata: Metadata = { title: { absolute: `${BRAND} for Sellers` } };

/** The store's sign-in pages: the mark's vine, drawn big on deep sage, running each form. */
export default function SellerAuthLayout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="seller">
      <SignInSurface surface="vine-wall">
        <VineWall
          notice={
            <>
              Stores on {BRAND} are run under our{" "}
              <a href={sectionUrl("customer", POLICY_PATHS.merchantTerms)}>Merchant Terms</a>. See
              our <a href={sectionUrl("customer", POLICY_PATHS.privacy)}>Privacy Notice</a> for how
              we handle your data.
            </>
          }
        >
          {children}
        </VineWall>
      </SignInSurface>
    </SectionAuthProvider>
  );
}

import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { SECTION_NAME, sectionUrl } from "@/lib/sections";
import { POLICY_PATHS } from "@/content/policies";
import { BRAND } from "@/lib/business";

export const metadata: Metadata = { title: { absolute: `${BRAND} for Sellers` } };

export default function SellerAuthLayout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="seller">
      <AuthShell
        title={SECTION_NAME.seller}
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
      </AuthShell>
    </SectionAuthProvider>
  );
}

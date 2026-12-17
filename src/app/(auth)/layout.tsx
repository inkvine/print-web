import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth-shell";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { SECTION_NAME, sectionUrl } from "@/lib/sections";
import { POLICY_PATHS } from "@/content/policies";

export default function CustomerAuthLayout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="customer">
      <AuthShell
        title={SECTION_NAME.customer}
        notice={
          <>
            By creating an account or signing in, you agree to our{" "}
            <a href={sectionUrl("customer", POLICY_PATHS.terms)}>Terms of Use</a> and acknowledge
            our <a href={sectionUrl("customer", POLICY_PATHS.privacy)}>Privacy Notice</a>.
          </>
        }
      >
        {children}
      </AuthShell>
    </SectionAuthProvider>
  );
}

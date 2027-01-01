import type { ReactNode } from "react";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { sectionUrl } from "@/lib/sections";
import { POLICY_PATHS } from "@/content/policies";
import { SignInSurface } from "./sign-in-surface";
import { UliWall } from "./uli-wall";

/** The storefront's sign-in pages, on the uli wall. The store signs in along the vine
 *  (./vine-sheet.tsx, on ./vine-wall.tsx) and staff on a staff pass (./staff-pass.tsx, in
 *  ./back-office.tsx). */
export default function CustomerAuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SectionAuthProvider section="customer">
      <SignInSurface surface="uli-wall">
        <UliWall
          notice={
            <>
              By creating an account or signing in, you agree to our{" "}
              <a href={sectionUrl("customer", POLICY_PATHS.terms)}>
                Terms of Use
              </a>{" "}
              and acknowledge our{" "}
              <a href={sectionUrl("customer", POLICY_PATHS.privacy)}>
                Privacy Notice
              </a>
              .
            </>
          }
        >
          {children}
        </UliWall>
      </SignInSurface>
    </SectionAuthProvider>
  );
}

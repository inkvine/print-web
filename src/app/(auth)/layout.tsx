import type { ReactNode } from "react";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { sectionUrl } from "@/lib/sections";
import { POLICY_PATHS } from "@/content/policies";
import { storefrontFonts } from "../(customer)/fonts";
import { InkFilters } from "../(customer)/brand";
import "../(customer)/storefront.css";
import { UliWall } from "./uli-wall";

/** The storefront's sign-in pages, on the uli wall. The store and staff sign-in keep their
 *  own plain shell (src/components/auth-shell.tsx). */
export default function CustomerAuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SectionAuthProvider section="customer">
      <div className={`storefront uli-wall ${storefrontFonts}`}>
        <InkFilters />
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
      </div>
    </SectionAuthProvider>
  );
}

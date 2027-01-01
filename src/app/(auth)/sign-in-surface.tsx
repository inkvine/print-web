import type { ReactNode } from "react";
import { storefrontFonts } from "../(customer)/fonts";
import { InkFilters } from "../(customer)/brand";
import "../(customer)/storefront.css";

/**
 * The ground every section signs in on, in the storefront's colours and type. Each section
 * has its own, so someone with more than one role can tell at a glance which door they're
 * at: readers the uli wall, stores the vine on deep sage, staff the back of the uli wall. The
 * store and staff sign-in reach the brand through here, as they do the shared forms.
 */
export function SignInSurface({
  surface,
  children,
}: {
  surface: "uli-wall" | "vine-wall" | "back-office";
  children: ReactNode;
}) {
  return (
    <div className={`storefront ${surface} ${storefrontFonts}`}>
      <InkFilters />
      {children}
    </div>
  );
}

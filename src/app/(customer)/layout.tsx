import { ReactNode } from "react";
import type { Metadata } from "next";
import { Header } from "@/app/(customer)/header/index";
import { Footer } from "@/app/(customer)/footer";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { BRAND } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import { InkFilters } from "./brand";
import { storefrontFonts } from "./fonts";
import "./storefront.css";

export const metadata: Metadata = {
  // Relative image and canonical URLs in pages resolve against the customer host.
  metadataBase: new URL(sectionUrl("customer", "/")),
  title: { absolute: BRAND, template: `%s · ${BRAND}` },
  description: "New and second-hand books from independent stores across Nigeria.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="customer">
      <div className={`storefront ${storefrontFonts}`}>
        <InkFilters />
        <Header />
        <main>{children}</main>
        <Footer />
      </div>
    </SectionAuthProvider>
  );
}

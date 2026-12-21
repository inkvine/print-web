import { ReactNode } from "react";
import type { Metadata } from "next";
import { DM_Sans, Libre_Baskerville } from "next/font/google";
import { Header } from "@/app/(customer)/header/index";
import { Footer } from "@/app/(customer)/footer";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { BRAND } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import "./storefront.css";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  variable: "--font-storefront-display",
  weight: ["400", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-storefront-sans",
});

export const metadata: Metadata = {
  // Relative image and canonical URLs in pages resolve against the customer host.
  metadataBase: new URL(sectionUrl("customer", "/")),
  title: { absolute: BRAND, template: `%s · ${BRAND}` },
  description: "New and second-hand books from independent stores across Nigeria.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="customer">
      <div className={`storefront ${libreBaskerville.variable} ${dmSans.variable}`}>
        <Header />
        <main>{children}</main>
        <Footer />
      </div>
    </SectionAuthProvider>
  );
}

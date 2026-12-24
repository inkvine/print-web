import { DM_Sans, Libre_Baskerville } from "next/font/google";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  variable: "--font-storefront-display",
  weight: ["400", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-storefront-sans",
});

/** The storefront's type, as classes: on the page and on anything drawn in a portal
 *  (with `storefront-layer`). */
export const storefrontFonts = `${libreBaskerville.variable} ${dmSans.variable}`;

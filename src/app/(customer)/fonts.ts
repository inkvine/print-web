import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  Patrick_Hand,
  Plus_Jakarta_Sans,
} from "next/font/google";


/** Headlines, interface and body copy. */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-storefront-sans",
});

/** The wordmark only. */
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "800",
  variable: "--font-storefront-wordmark",
});

/** Typed labels, editions and grade stamps. */
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-storefront-typed",
});

/** Pencil: prices and notes on pre-loved copies only. */
const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-storefront-pencil",
});

/** The storefront's type, as classes: on the page and on anything drawn in a portal
 *  (with `storefront-layer`). The home page's serif, for its headline and the gilt on the
 *  hero drawing's books, is not here but in ./_home/press-font.ts, so no other page
 *  downloads it. */
export const storefrontFonts = [jakarta, bricolage, plexMono, patrickHand]
  .map((font) => font.variable)
  .join(" ");

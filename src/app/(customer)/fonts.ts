import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  Libre_Baskerville,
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

/** Gilt titles on the books in the home page's hero drawing, and nowhere else: fixed English
 *  words, so latin only. Not preloaded, so only a page showing the drawing downloads it. */
const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-storefront-gilt",
  preload: false,
});

/** The storefront's type, as classes: on the page and on anything drawn in a portal
 *  (with `storefront-layer`). */
export const storefrontFonts = [
  jakarta,
  bricolage,
  plexMono,
  patrickHand,
  baskerville,
]
  .map((font) => font.variable)
  .join(" ");

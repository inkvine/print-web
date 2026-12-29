import localFont from "next/font/local";

/** The home page's serif, IM Fell English: digitised from printed pages of the Fell types, so
 *  the ink's spread and uneven edges are the type's own. It sets the headline, "Books, passed
 *  hand to hand.", and the gilt on the hero drawing's spines (./worn-stack.tsx). Here, not in
 *  ../fonts.ts, so only the home page loads it.
 *
 *  The file holds only the letters those use (21.5 KB, against 60 KB for the whole font). Put
 *  new words in either place and their new letters fall back to Georgia, so cut the file again
 *  with Google Fonts' text= subsetting, passing every word the font sets:
 *  https://fonts.googleapis.com/css2?family=IM+Fell+English&text=Books%2C%20passed%20hand%20to%20hand.%20CHEMISTRY%20NOVEL%20HISTORY%20POETRY%20A.%20OKAFOR%20T.%20ADEYEMI%20H.%20BELLO%20K.%20OBI%203rd%20ed.
 *  Latin only, with no Igbo or Yoruba letters: never for book titles or anyone's text.
 *  Licensed under the SIL Open Font License (./fonts/OFL.txt). */
export const pressFont = localFont({
  src: "./fonts/im-fell-english-home.woff2",
  weight: "400",
  style: "normal",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

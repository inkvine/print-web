/**
 * The storefront's brand pieces, drawn as on the identity canvas: the mark, the section
 * break, stamps, and the filters and worn corners its CSS uses (./storefront.css).
 */
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The one buy button on a screen (the buy box, the cart's Checkout, Proceed to payment):
 *  dusty ochre with ink type. Warm, and never mistaken for an error; every other button
 *  stays ink. */
export const BUY_BUTTON =
  "bg-[color:var(--ochre)] text-[color:var(--ink)] hover:bg-[color:color-mix(in_srgb,var(--ochre)_86%,var(--ink))]";

/** The palette for drawings, where a CSS variable can't reach. Keep it in step with the
 *  tokens in ./storefront.css. */
export const INK = {
  ink: "#2f3247",
  ground: "#f2ece0",
  sheet: "#faf6ee",
  clay: "#9a4e3b",
  ochre: "#c9a464",
  sage: "#6e8b74",
  pencil: "#6b6a70",
  pencilLine: "#8a8890",
  tintSlate: "#dfe0e6",
} as const;

/** The SVG filters the CSS names: ink bleeding into paper (`.ink`) and a rubber stamp's
 *  speckle (`.stamp`). Drawn once, by the layout. */
export function InkFilters() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden
      focusable="false"
      className="pointer-events-none absolute overflow-hidden"
    >
      <filter id="iv-ink" x="-5%" y="-10%" width="110%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="noise" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale={2.2}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <filter id="iv-stamp" x="-5%" y="-15%" width="110%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves={1} seed={7} result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.55"
          result="holes"
        />
        <feComposite in="SourceGraphic" in2="holes" operator="in" result="speckled" />
        <feDisplacementMap
          in="speckled"
          in2="noise"
          scale={1.5}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  );
}

/** The mark's stem, hand-inked: the outline of the line
 *  `M30 56 C33 46 27 36 31 27 C34 16 48 14 49 25 C50 34 38 37 36 29 C34 22 44 21 43 27`
 *  drawn at a width that lands a little light, swells up the stem and thins as it winds into
 *  the coil, as an uli line drawn with a stick does (the Logo board on the identity canvas).
 *  Generated, not drawn by hand: change the line or the width rule and generate it again. */
const MARK_STEM =
  "M31.6 56.4 L31.8 55.8 L32 55.1 L32.2 54.5 L32.3 53.8 L32.5 53.1 L32.7 52.5 L32.8 51.8 L32.9 51.1 L33 50.4 L33.1 49.8 L33.1 49.1 L33.2 48.4 L33.2 47.8 L33.1 47.1 L33.1 46.5 L33 45.8 L33 45.2 L32.9 44.5 L32.8 43.9 L32.8 43.3 L32.7 42.7 L32.6 42 L32.5 41.4 L32.5 40.8 L32.4 40.2 L32.3 39.6 L32.3 39 L32.2 38.4 L32.1 37.9 L32.1 37.3 L32.1 36.7 L32 36.2 L32 35.6 L32 35.1 L32 34.5 L32 34 L32 33.4 L32.1 32.9 L32.1 32.4 L32.2 31.9 L32.3 31.4 L32.4 30.9 L32.5 30.4 L32.6 29.9 L32.8 29.4 L32.9 29 L33.1 28.5 L33.4 27.8 L33.6 27.1 L33.8 26.6 L34 26 L34.2 25.5 L34.4 25.1 L34.7 24.6 L35 24.2 L35.3 23.8 L35.6 23.4 L35.9 23 L36.2 22.6 L36.5 22.3 L36.9 22 L37.3 21.7 L37.6 21.4 L38 21.2 L38.4 21 L38.7 20.8 L39.1 20.6 L39.5 20.4 L39.9 20.3 L40.3 20.2 L40.7 20.1 L41 20 L41.4 20 L41.8 20 L42.1 20 L42.5 20 L42.8 20.1 L43.1 20.1 L43.4 20.2 L43.7 20.3 L44 20.4 L44.3 20.6 L44.5 20.7 L44.8 20.9 L45 21.1 L45.2 21.3 L45.5 21.6 L45.7 21.8 L45.9 22.1 L46.1 22.5 L46.2 22.8 L46.4 23.2 L46.5 23.7 L46.7 24.1 L46.8 24.6 L46.9 25.2 L46.9 25.7 L47 26.1 L47 26.5 L46.9 26.9 L46.9 27.2 L46.9 27.6 L46.8 27.9 L46.7 28.3 L46.6 28.6 L46.4 28.9 L46.3 29.2 L46.1 29.4 L46 29.7 L45.8 30 L45.6 30.2 L45.3 30.4 L45.1 30.7 L44.8 30.9 L44.6 31.1 L44.3 31.2 L44 31.4 L43.8 31.5 L43.5 31.7 L43.2 31.8 L42.9 31.9 L42.6 32 L42.3 32 L42 32.1 L41.7 32.1 L41.4 32.1 L41.1 32.1 L40.8 32 L40.5 32 L40.2 31.9 L39.9 31.8 L39.7 31.7 L39.4 31.6 L39.2 31.5 L38.9 31.3 L38.7 31.1 L38.5 30.9 L38.2 30.7 L38 30.4 L37.8 30.1 L37.7 29.8 L37.5 29.5 L37.3 29.1 L37.2 28.7 L37.1 28.3 L37 28 L37 27.6 L36.9 27.3 L36.9 27.1 L36.9 26.8 L37 26.5 L37 26.3 L37.1 26.1 L37.1 25.9 L37.2 25.7 L37.3 25.5 L37.4 25.3 L37.6 25.2 L37.7 25 L37.8 24.9 L38 24.7 L38.2 24.6 L38.3 24.5 L38.5 24.4 L38.7 24.3 L38.9 24.2 L39.1 24.2 L39.3 24.1 L39.5 24.1 L39.7 24.1 L39.9 24 L40.1 24.1 L40.3 24.1 L40.5 24.1 L40.7 24.1 L40.8 24.2 L41 24.3 L41.2 24.3 L41.3 24.4 L41.4 24.5 L41.6 24.6 L41.7 24.7 L41.8 24.9 L41.9 25 L42 25.2 L42 25.4 L42.1 25.6 L42.1 25.8 L42.2 26 L42.2 26.3 L42.1 26.5 L42.1 26.9 L42.1 27.2 L42.3 27.6 L42.5 27.8 L42.9 27.9 L43.2 27.9 L43.6 27.7 L43.8 27.5 L43.9 27.1 L44 26.7 L44 26.3 L44 25.9 L43.9 25.5 L43.9 25.1 L43.8 24.8 L43.7 24.5 L43.5 24.1 L43.3 23.8 L43.1 23.6 L42.9 23.3 L42.7 23.1 L42.4 22.9 L42.1 22.7 L41.8 22.5 L41.5 22.4 L41.2 22.3 L40.9 22.2 L40.6 22.1 L40.3 22.1 L39.9 22.1 L39.6 22.1 L39.3 22.1 L39 22.1 L38.6 22.2 L38.3 22.3 L38 22.4 L37.7 22.5 L37.3 22.7 L37 22.8 L36.7 23 L36.5 23.2 L36.2 23.5 L35.9 23.7 L35.7 24 L35.5 24.3 L35.3 24.6 L35.1 25 L34.9 25.3 L34.8 25.7 L34.7 26.1 L34.6 26.5 L34.6 27 L34.5 27.4 L34.6 27.9 L34.6 28.3 L34.7 28.8 L34.8 29.3 L34.9 29.9 L35.1 30.4 L35.3 30.9 L35.5 31.4 L35.8 31.9 L36.1 32.3 L36.4 32.7 L36.8 33.1 L37.1 33.5 L37.5 33.8 L37.9 34.1 L38.4 34.3 L38.8 34.5 L39.3 34.7 L39.7 34.9 L40.2 35 L40.7 35.1 L41.1 35.2 L41.6 35.2 L42.1 35.2 L42.6 35.2 L43.1 35.1 L43.6 35.1 L44.1 35 L44.6 34.8 L45 34.7 L45.5 34.5 L46 34.3 L46.4 34.1 L46.9 33.8 L47.3 33.5 L47.7 33.2 L48.1 32.8 L48.5 32.5 L48.9 32.1 L49.2 31.6 L49.5 31.2 L49.8 30.7 L50.1 30.2 L50.4 29.7 L50.6 29.2 L50.8 28.6 L50.9 28 L51 27.4 L51.1 26.8 L51.2 26.1 L51.2 25.4 L51.1 24.8 L51.1 24 L50.9 23.3 L50.8 22.5 L50.6 21.8 L50.3 21.1 L50.1 20.5 L49.7 19.9 L49.4 19.3 L49 18.7 L48.6 18.2 L48.1 17.8 L47.6 17.3 L47.1 16.9 L46.5 16.6 L46 16.3 L45.4 16 L44.8 15.8 L44.2 15.7 L43.6 15.5 L43 15.4 L42.3 15.4 L41.7 15.4 L41.1 15.4 L40.5 15.5 L39.8 15.5 L39.2 15.7 L38.6 15.8 L38 16 L37.4 16.2 L36.8 16.5 L36.2 16.8 L35.6 17.1 L35 17.5 L34.4 17.8 L33.9 18.3 L33.3 18.7 L32.8 19.2 L32.3 19.7 L31.8 20.2 L31.4 20.8 L30.9 21.4 L30.5 22 L30.1 22.7 L29.7 23.3 L29.4 24 L29.1 24.8 L28.8 25.6 L28.6 26.2 L28.4 26.6 L28.2 27.3 L28 28 L27.8 28.6 L27.6 29.3 L27.5 29.9 L27.4 30.6 L27.3 31.3 L27.2 31.9 L27.2 32.6 L27.1 33.2 L27.1 33.9 L27.1 34.5 L27.2 35.2 L27.2 35.8 L27.2 36.4 L27.3 37.1 L27.3 37.7 L27.4 38.3 L27.5 39 L27.5 39.6 L27.6 40.2 L27.7 40.8 L27.8 41.4 L27.9 42 L27.9 42.6 L28 43.3 L28.1 43.9 L28.2 44.5 L28.2 45.1 L28.3 45.7 L28.4 46.2 L28.4 46.8 L28.5 47.4 L28.5 48 L28.6 48.6 L28.6 49.2 L28.7 49.7 L28.7 50.3 L28.8 50.9 L28.8 51.5 L28.8 52.1 L28.8 52.6 L28.8 53.2 L28.7 53.8 L28.7 54.4 L28.6 54.9 L28.4 55.6 L28.4 56.2 L28.6 56.8 L29 57.3 L29.6 57.6 L30.2 57.6 L30.8 57.4 L31.3 57 Z";
const MARK_LEAF = "M31 43 C24 42.4 18.2 37.4 16.6 29.6 C23.6 30.6 29.2 35.6 31 43 Z";
/** The dot: a drop of dye, not a compass circle. */
const MARK_DOT =
  "M21.3 14.5 C23.5 14.7 24.9 16.5 24.7 18.5 C24.5 20.6 22.7 21.8 20.7 21.6 C18.6 21.4 17.2 19.7 17.4 17.7 C17.6 15.7 19.2 14.3 21.3 14.5 Z";

/** The mark: a vine stem curling into an uli coil, with a leaf and a dot. The stem takes
 *  the text colour; on a dark ground the leaf turns paper and the dot ochre. (The favicon,
 *  app/icon.svg, keeps an even line: the taper is lost at 16 pixels.) */
export function InkvineMark({
  tone = "ink",
  className,
}: {
  tone?: "ink" | "light";
  className?: string;
}) {
  return (
    <svg viewBox="7 10 52 52" aria-hidden focusable="false" className={className}>
      <path d={MARK_STEM} fill="currentColor" />
      <path d={MARK_LEAF} fill={tone === "ink" ? INK.sage : INK.ground} />
      <path d={MARK_DOT} fill={tone === "ink" ? INK.clay : INK.ochre} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <span className={cn("font-wordmark leading-none", className)}>inkvine</span>;
}

/** A section break, as a book prints one between the sections of a chapter: two hairline
 *  rules with the mark's uli coil between them, its dot in ufie. Only between two sections
 *  on the same paper: never before the footer or the sell band, whose own edge is the break. */
export function SectionBreak({ className }: { className?: string }) {
  const rule = "h-px flex-[0_1_180px] bg-[color:var(--ink)] opacity-40";
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-3.5 px-4 py-4", className)}>
      <span className={rule} />
      <svg width={54} height={35} viewBox="16 10 46 30" className="flex-none">
        <path
          d="M36 26 C36 23 40 23 40 26.5 C40 31 32 31 32 26 C32 19.5 44 18.5 44.5 26.5 C45 34.5 28 35.5 27.5 26 C27 16 46 12.5 50 24.5"
          fill="none"
          stroke={INK.ink}
          strokeWidth={1.7}
          strokeLinecap="round"
        />
        <circle cx={56.5} cy={22} r={2.6} fill={INK.clay} />
      </svg>
      <span className={rule} />
    </div>
  );
}

/** Two pencil strokes under a word, as on the headline's "hand to hand". The word's
 *  element must be `relative inline-block`. */
export function PencilUnderline() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 14"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-[9px] left-0 h-3 w-full"
    >
      <path
        d="M3 6 C50 4 120 8 196 5 M8 10 C70 8 130 11 190 9"
        fill="none"
        stroke={INK.pencilLine}
        strokeWidth={1.6}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** A rubber stamp: a pre-loved copy's grade (`grade`) or a fact of buying (`fact`). `tilt`
 *  turns it, in degrees. (The hero's "Second life" is drawn into its picture.) */
export function Stamp({
  children,
  size = "grade",
  tilt = -2,
  as: Tag = "span",
  className,
}: {
  children: ReactNode;
  size?: "grade" | "fact";
  tilt?: number;
  as?: "span" | "dt";
  className?: string;
}) {
  return (
    <Tag
      className={cn("stamp", size === "fact" && "stamp-fact", className)}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/** The same small number for the same text, so a book or a copy keeps its wear wherever
 *  it's shown. */
function pick(seed: string, count: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % count;
}

/** One of six sets of uneven corners (`.worn-1` to `.worn-6`). */
export function wornCorners(seed: string): string {
  return `worn-${pick(seed, 6) + 1}`;
}

/** One of four sheet shapes (`.sheet` and `.sheet-2` to `.sheet-4`), for cards in a list. */
export function sheetShape(seed: string): string {
  const shape = pick(seed, 4);
  return shape === 0 ? "" : `sheet-${shape + 1}`;
}

const TINTS = ["tint-clay", "tint-slate", "tint-ochre", "tint-sage"] as const;

/** The quiet fill for a name (a genre, a cover with no picture): the same everywhere. */
export function tintFor(label: string): (typeof TINTS)[number] {
  return TINTS[pick(label, TINTS.length)]!;
}

/** A library spine dot's colour for a genre: indigo, teal, plum, ochre or sage, never red,
 *  so it can't read as an error. The genre is always written too. */
const GENRE_DOTS = ["#3f4c82", "#3d7a78", "#73506f", "#c9a464", "#6e8b74"] as const;

export function genreDot(genre: string): (typeof GENRE_DOTS)[number] {
  return GENRE_DOTS[pick(genre, GENRE_DOTS.length)]!;
}

/** How thick a standing book's page block is, in px, from its page count: a 72-page book
 *  is thin, a 640-page one fat. Unknown counts stand at a middling 10px. */
export function pageBlock(pages?: number | null): number {
  if (!pages || pages < 1) return 10;
  return Math.max(6, Math.min(18, Math.round(5 + pages / 48)));
}

/** Tilts for a row of stamps, so no two neighbours lean the same way. */
export const STAMP_TILTS = [-2, 1.5, -1.5, 2] as const;

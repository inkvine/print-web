import { Fragment, type ReactNode } from "react";
import { INK } from "../brand";
import { pressFont } from "./press-font";

/* The hero's drawing, as on the identity canvas (Hero drawing board): a lifelike stack of
 * five worn books, each a box seen a little from above and to the left, so its front (a
 * rounded cloth spine, or the page edges), its top (the cover) and its right end (boards and
 * pages) show. Shaded with gradients and soft shadows, not outlined. One ufie ribbon
 * bookmark hangs straight down through the stack, over one book and behind the next, then
 * lies on the table and curls into the uli coil: a line passed from book to book. "Second
 * life" is stamped on the most worn book only: Inkvine sells new books too, so the stamp is
 * never the whole scene. Every spine reads as a real book's: a title, an author, and a small
 * uli mark where the publisher's logo would be. */

/** How the depth recedes: up and to the right. */
const DX = 22;
const DY = -15;
/** How thick a cover board is, where the pages show between two. */
const BOARD = 3;

/** Where the ribbon hangs, and how wide it is. Its line is straight, so the eye joins the
 *  pieces it can see across the books it passes behind. */
const RIBBON_X = 372;
const RIBBON_W = 13;

/** The drawing is shown once a page, so its gradient and filter ids can be fixed. */
const id = (name: string) => `iv-stack-${name}`;
const url = (name: string) => `url(#${id(name)})`;

/** Gilt type: the headline's IM Fell (./press-font.ts). It has no bold, so a thin outline in
 *  the gilt's own colour gives back a stamped title's weight: a drawing's trick, never for
 *  interface text. Each text's stroke is its fill. */
const giltType = (size: number, letterSpacing: number) => ({
  textAnchor: "middle" as const,
  fontSize: size,
  letterSpacing,
  strokeWidth: Math.round(size * 5) / 100,
  strokeLinejoin: "round" as const,
  style: pressFont.style,
});

type Book = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  colour: string;
  /** What faces the reader: a rounded cloth spine, or the page edges. */
  face: "spine" | "pages";
  title?: string;
  titleSize?: number;
  titleX?: number;
  /** Raised bands across the spine, as on an old hardback. */
  bands?: boolean;
  /** Yellowed pages. */
  aged?: boolean;
  /** The stamped book: its cloth sun-faded, its gilt rubbed, its edges rough and frayed.
   *  Its `colour` is already the faded one. */
  veryWorn?: boolean;
  rotate?: number;
  /** The author, the edition, the publisher's mark, the ribbon: drawn on the face, under its
   *  edge. The very worn book's go through its rubbed gilt, so they use the faded gilt. */
  extra?: ReactNode;
};

/** The uli coil from the mark, as a gilt ornament: drawn about its start, 19 across. */
const COIL = "M0 0 C0 -4 6 -4 6 1 C6 8 -6 8 -6 0 C-6 -10 12 -12 13 1";

/** Bottom to top. Each spine has a genre title and an author, and a small uli mark where a
 *  publisher's logo would sit: at the tail (the right end), or at the head where the stamp
 *  covers the tail. No publisher names; the authors are invented. */
const BOOKS: Book[] = [
  {
    left: 70,
    right: 468,
    top: 356,
    bottom: 420,
    colour: "#3e4a74",
    face: "spine",
    title: "CHEMISTRY",
    titleSize: 20,
    titleX: 196,
    bands: true,
    extra: (
      <>
        <SpineText x={327} y={384.5} size={10} spacing={1.4}>
          A. OKAFOR
        </SpineText>
        <SpineText x={327} y={400} size={11} spacing={0.4}>
          3rd ed.
        </SpineText>
        {/* The tail panel, past the last band */}
        <circle
          cx={456}
          cy={388}
          r={8.5}
          fill="none"
          stroke={url("gilt")}
          strokeWidth={1.2}
        />
        <Mark kind="coil" x={454} y={388.5} scale={0.52} />
        <RibbonFront top={356} bottom={420} />
      </>
    ),
  },
  {
    left: 104,
    right: 452,
    top: 306,
    bottom: 356,
    colour: "#e8dfcc",
    face: "pages",
    aged: true,
    rotate: -0.8,
  },
  {
    left: 58,
    right: 436,
    top: 254,
    bottom: 306,
    colour: "#5f7d66",
    face: "spine",
    title: "NOVEL",
    titleSize: 20,
    titleX: 255,
    rotate: 0.6,
    extra: (
      <>
        <SpineText x={130} y={284} size={11} spacing={1.4}>
          T. ADEYEMI
        </SpineText>
        <Mark kind="coil" x={406} y={282} />
        <RibbonFront top={254} bottom={306} />
      </>
    ),
  },
  {
    left: 116,
    right: 436,
    top: 208,
    bottom: 254,
    colour: "#8a4a3d",
    face: "spine",
    title: "HISTORY",
    titleSize: 19,
    titleX: 305,
    bands: true,
    aged: true,
    veryWorn: true,
    rotate: -0.7,
    extra: (
      <>
        {/* The head panel: the stamp covers the tail */}
        <Mark kind="star" x={128} y={231} scale={0.62} faded />
        <SpineText x={192} y={234.6} size={10} spacing={1.4} faded>
          H. BELLO
        </SpineText>
      </>
    ),
  },
  {
    left: 150,
    right: 398,
    top: 172,
    bottom: 208,
    colour: "#b88f45",
    face: "spine",
    title: "POETRY",
    titleSize: 14,
    titleX: 262,
    rotate: 0.9,
    extra: (
      <>
        <SpineText x={186} y={193.3} size={9} spacing={1.2}>
          K. OBI
        </SpineText>
        <Mark kind="moon" x={342} y={190} scale={0.7} />
        <RibbonFront top={172} bottom={208} />
      </>
    ),
  },
];

/** Where the very worn book's cloth is scratched: [across, down] as fractions of its front,
 *  then the scratch's length and drop. */
const SCRATCHES = [
  [0.08, 0.7, 26, -6],
  [0.24, 0.3, 18, 4],
  [0.66, 0.25, 30, -3],
  [0.78, 0.68, 20, 5],
  [0.4, 0.82, 16, -2],
] as const;

/** Rounds a coordinate to a tenth. */
const n = (value: number) => Math.round(value * 10) / 10;

/** The ribbon on the table, drawn in plan and squashed to half height so it lies flat: it
 *  comes out from under the bottom book, swings right and curls inward into the coil. */
const RIBBON_ON_TABLE = (() => {
  const x = RIBBON_X + RIBBON_W / 2;
  const turns = 1.55;
  const coil = Array.from({ length: 91 }, (_, i) => {
    const t = i / 90;
    const angle = Math.PI * 0.62 + t * turns * 2 * Math.PI;
    const radius = 30 - 23 * t;
    return [x + 96 + radius * Math.cos(angle), 452 + radius * Math.sin(angle)];
  });
  const [[startX, startY], ...rest] = coil;
  return (
    `M${x} 416 L${x} 426 C${x} ${n(startY - 4)} ${n(startX - 18)} ${n(startY + 6)} ${n(startX)} ${n(startY)} ` +
    rest.map(([cx, cy]) => `L${n(cx)} ${n(cy)}`).join(" ")
  );
})();
const FLAT_ON_TABLE = "translate(0 420) scale(1 0.5) translate(0 -420)";

/** A colour lighter (`factor` above 1, towards white) or darker (below 1). */
function shade(hex: string, factor: number): string {
  const channels = [1, 3, 5].map((at) => {
    const c = parseInt(hex.slice(at, at + 2), 16);
    const value =
      factor >= 1 ? Math.min(255, c + (255 - c) * (factor - 1)) : c * factor;
    return Math.trunc(value).toString(16).padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

/** The lines of a page block, one every `step` between two edges, each dropping `drop`. */
function pageLines(
  x1: number,
  x2: number,
  top: number,
  bottom: number,
  step: number,
  drop = 0,
): string {
  const lines: string[] = [];
  for (let y = top + step; y < bottom - 0.5; y += step) {
    lines.push(`M${x1} ${n(y)} L${x2} ${n(y + drop)}`);
  }
  return lines.join(" ");
}

/** The edge of a very worn book's cloth, frayed into tiny steps; `inward` is 1 along the top
 *  and -1 along the bottom. */
function fray(left: number, width: number, y: number, inward: 1 | -1): string {
  let d = `M${left + 10} ${y + inward * 0.5}`;
  for (let i = 0; i < Math.trunc((width - 20) / 6); i += 1) {
    d += ` L${left + 10 + i * 6} ${y + inward * (i % 2 ? 2.2 : 0.2)}`;
  }
  return d;
}

/** The same run of numbers in [0, 1) for the same seed, so the drawing never changes. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Loose threads along a frayed cloth edge, poking out (`out` is -1 up, 1 down): most
 *  sun-faded, some still dark. */
function threads(
  left: number,
  right: number,
  y: number,
  out: 1 | -1,
  seed: number,
) {
  const random = seeded(seed);
  const between = (low: number, high: number) => low + (high - low) * random();
  const light: string[] = [];
  const dark: string[] = [];
  for (let x = left + 4 + between(9, 24); x <= right - 4; x += between(9, 24)) {
    const length = between(1.4, 3.4) * out;
    const bend = between(-1.8, 1.8);
    (random() < 0.62 ? light : dark).push(
      `M${n(x)} ${y} q${n(bend / 2)} ${n(length / 2)} ${n(bend)} ${n(length)}`,
    );
  }
  return { light: light.join(" "), dark: dark.join(" ") };
}

export function WornStack({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 120 560 345"
      role="img"
      aria-label="A stack of five books, lit from above, with gilt titles and authors on their spines and a small uli mark where a publisher’s logo would be: Chemistry by A. Okafor, 3rd edition, a paperback turned to show its yellowed page edges, a novel by T. Adeyemi, a very worn history book by H. Bello, its oxblood cloth sun-faded, its gilt rubbed and its edges frayed, stamped “Second life”, and Poetry by K. Obi on top. One red ribbon bookmark starts on the top book and hangs straight down, over the front of one book and behind the next, and curls into the uli coil on the table. A pencil note says every page is still there."
      className={className}
    >
      <Defs />
      <ellipse
        cx={300}
        cy={424}
        rx={250}
        ry={14}
        fill={INK.ink}
        opacity={0.22}
        filter={url("soft")}
      />
      <path
        d="M30 424 C150 420 380 428 520 422"
        fill="none"
        stroke={INK.ink}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.55}
      />
      {BOOKS.map((book, index) => (
        <BookShape key={index} book={book} index={index} />
      ))}

      {/* The ribbon's end on the top book's cover, turned with that book, then the ribbon
          on the table */}
      <g transform="rotate(0.9 274 190)">
        <RibbonHead />
      </g>
      <RibbonTable />

      {/* The pencil note, pointing at the paperback's page edges */}
      <g
        fontSize={18}
        fill={INK.pencil}
        style={{ fontFamily: "var(--font-storefront-pencil), cursive" }}
      >
        <text x={2} y={326}>
          every page
        </text>
        <text x={8} y={346}>
          still there
        </text>
      </g>
      <path
        d="M84 350 C92 348 98 344 104 338 M104 338 L96 339 M104 338 L101 346"
        fill="none"
        stroke={INK.pencil}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* "Second life", stamped across the page ends of the most worn book (History) */}
      <g transform="rotate(-8 488 224)" filter="url(#iv-stamp)">
        <rect
          x={425}
          y={208}
          width={126}
          height={32}
          rx={4}
          fill="none"
          stroke={INK.clay}
          strokeWidth={2.4}
        />
        <text
          x={488}
          y={229}
          textAnchor="middle"
          fontSize={14}
          fontWeight={700}
          letterSpacing={1.2}
          fill={INK.clay}
          style={{
            fontFamily: "var(--font-storefront-typed), ui-monospace, monospace",
          }}
        >
          SECOND LIFE
        </text>
      </g>
    </svg>
  );
}

/** The shadows, cloth grain and gilt, and each book's spine and cover shading. */
function Defs() {
  return (
    <defs>
      <filter id={id("soft")} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={5} />
      </filter>
      <filter id={id("ao")} x="-10%" y="-50%" width="120%" height="200%">
        <feGaussianBlur stdDeviation={2.2} />
      </filter>
      <filter id={id("cloth")} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency={1.6}
          numOctaves={2}
          seed={4}
          result="noise"
        />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0"
          result="grain"
        />
        <feComposite in="grain" in2="SourceGraphic" operator="in" />
      </filter>
      <linearGradient id={id("gilt")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0d690" />
        <stop offset="0.55" stopColor="#cfa752" />
        <stop offset="1" stopColor="#a5802f" />
      </linearGradient>
      {/* The very worn book: its cloth sun-faded unevenly, most along the top where the light
          falls; every edge roughened; its gilt rubbed half away. */}
      <filter id={id("fade")} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.026 0.1"
          numOctaves={4}
          seed={11}
          result="noise"
        />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0.8  0 0 0 0 0.62  0 0 0 0 0.52  0 0 0 0.62 -0.13"
          result="faded"
        />
        <feComposite in="faded" in2="SourceGraphic" operator="in" />
      </filter>
      <linearGradient id={id("fadetop")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#cfa48b" stopOpacity={0.26} />
        <stop offset="0.6" stopColor="#cfa48b" stopOpacity={0.07} />
        <stop offset="1" stopColor="#cfa48b" stopOpacity={0} />
      </linearGradient>
      <filter id={id("rough")} x="-3%" y="-20%" width="106%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.3}
          numOctaves={2}
          seed={9}
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale={2.6}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <filter id={id("rubbed")} x="-2%" y="-10%" width="104%" height="120%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.7}
          numOctaves={2}
          seed={5}
          result="noise"
        />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.6"
          result="holes"
        />
        <feComposite in="SourceGraphic" in2="holes" operator="in" />
      </filter>
      <linearGradient id={id("giltfade")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2cf9c" />
        <stop offset="0.55" stopColor="#c3a66e" />
        <stop offset="1" stopColor="#9a8152" />
      </linearGradient>
      <linearGradient id={id("pages")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#efe5cd" />
        <stop offset="1" stopColor="#d9caa6" />
      </linearGradient>
      <linearGradient id={id("ribbon")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b8654f" />
        <stop offset="0.3" stopColor="#a1513d" />
        <stop offset="0.75" stopColor="#8e4332" />
        <stop offset="1" stopColor="#6f3225" />
      </linearGradient>
      {BOOKS.map(({ colour }, index) => (
        <Fragment key={index}>
          <linearGradient id={id(`spine${index}`)} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(colour, 1.18)} />
            <stop offset="0.28" stopColor={shade(colour, 1.06)} />
            <stop offset="0.7" stopColor={colour} />
            <stop offset="1" stopColor={shade(colour, 0.72)} />
          </linearGradient>
          <linearGradient id={id(`top${index}`)} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={shade(colour, 1.12)} />
            <stop offset="1" stopColor={shade(colour, 0.95)} />
          </linearGradient>
        </Fragment>
      ))}
    </defs>
  );
}

/** One book: the shadow it casts, its top and right end, its face, and its wear. A very worn
 *  book is drawn through the rough filter, its rubbed gilt on top. */
function BookShape({ book, index }: { book: Book; index: number }) {
  const { left: L, right: R, top: T, bottom: B } = book;
  const body = <BookBody book={book} index={index} />;
  return (
    <g transform={`rotate(${book.rotate ?? 0} ${(L + R) / 2} ${(T + B) / 2})`}>
      <rect
        x={L + 6}
        y={B - 3}
        width={R - L + DX - 4}
        height={7}
        fill={INK.ink}
        opacity={0.28}
        filter={url("ao")}
      />
      {book.veryWorn ? (
        <>
          <g filter={url("rough")}>{body}</g>
          <g filter={url("rubbed")} opacity={0.82}>
            <SpineGilt book={book} />
          </g>
        </>
      ) : (
        body
      )}
    </g>
  );
}

function BookBody({ book, index }: { book: Book; index: number }) {
  const { left: L, right: R, top: T, bottom: B, colour } = book;
  const top = `M${L} ${T} L${R} ${T} L${R + DX} ${T + DY} L${L + DX} ${T + DY} Z`;
  const end = `M${R} ${T} L${R + DX} ${T + DY} L${R + DX} ${B + DY} L${R} ${B} Z`;
  const pages = `M${R} ${T + BOARD} L${R + DX - 2} ${T + DY + BOARD} L${R + DX - 2} ${B + DY - BOARD} L${R} ${B - BOARD} Z`;
  return (
    <>
      {/* The cover board, lit from above */}
      <path d={top} fill={url(`top${index}`)} />
      <path d={top} fill="#000" filter={url("cloth")} />
      {book.veryWorn && <path d={top} fill="#000" filter={url("fade")} />}
      <path
        d={`M${L} ${T} L${L + DX} ${T + DY} L${R + DX} ${T + DY}`}
        fill="none"
        stroke={shade(colour, 1.25)}
        strokeWidth={1}
        opacity={0.6}
      />
      {/* The right end: two boards, the pages between */}
      <path d={end} fill={shade(colour, 0.8)} />
      <path d={pages} fill={url("pages")} />
      {book.aged && (
        <path d={pages} fill="#b89a5a" opacity={book.veryWorn ? 0.3 : 0.18} />
      )}
      <path
        d={pageLines(R, R + DX - 2, T + BOARD, B - BOARD, 2.4, DY)}
        fill="none"
        stroke="#a8946a"
        strokeWidth={0.7}
        opacity={0.55}
      />
      {book.face === "spine" ? (
        <Spine book={book} index={index} />
      ) : (
        <PageEdges book={book} />
      )}
      {book.veryWorn && <HeavyWear book={book} />}
      <path
        d={`M${L + 3} ${B - 6} L${L + 8} ${B - 2} M${R - 9} ${T + 3} L${R - 4} ${T + 8}`}
        stroke="#fff"
        strokeWidth={1.4}
        strokeLinecap="round"
        opacity={0.28}
      />
    </>
  );
}

/** A rounded cloth spine: shading, grain, raised bands and a gilt title. */
function Spine({ book, index }: { book: Book; index: number }) {
  const { left: L, right: R, top: T, bottom: B, colour } = book;
  const highlight = n(T + (B - T) * 0.22);
  const front = { x: L, y: T, width: R - L, height: B - T, rx: 5 };
  return (
    <>
      <rect {...front} fill={url(`spine${index}`)} />
      <rect {...front} fill="#000" filter={url("cloth")} />
      {book.veryWorn && (
        <>
          <rect {...front} fill="#000" filter={url("fade")} />
          <rect {...front} fill={url("fadetop")} />
        </>
      )}
      <path
        d={`M${L + 6} ${highlight} L${R - 6} ${highlight}`}
        stroke="#fff"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.13}
      />
      {book.bands &&
        [L + 26, L + 36, R - 36, R - 26].map((x) => (
          <g key={x}>
            <rect
              x={x - 2.5}
              y={T + 1}
              width={5}
              height={B - T - 2}
              rx={2}
              fill={shade(colour, 1.2)}
              opacity={0.55}
            />
            <rect
              x={x + 1.5}
              y={T + 1}
              width={1.6}
              height={B - T - 2}
              fill={shade(colour, 0.6)}
              opacity={0.7}
            />
          </g>
        ))}
      {!book.veryWorn && <SpineGilt book={book} />}
      <rect
        {...front}
        fill="none"
        stroke={shade(colour, 0.62)}
        strokeWidth={1}
      />
    </>
  );
}

/** A spine's gilt title and ornaments; faded on the very worn book. */
function SpineGilt({ book }: { book: Book }) {
  const { left: L, right: R, top: T, bottom: B } = book;
  const size = book.titleSize ?? 20;
  const title = { x: book.titleX ?? (L + R) / 2, ...giltType(size, 3) };
  const titleY = n((T + B) / 2 + size * 0.36);
  return (
    <>
      {book.title && (
        <>
          <text
            {...title}
            y={n(titleY + 1.2)}
            fill="#000"
            stroke="#000"
            opacity={book.veryWorn ? 0.22 : 0.35}
          >
            {book.title}
          </text>
          <text
            {...title}
            y={titleY}
            fill={url(book.veryWorn ? "giltfade" : "gilt")}
            stroke={url(book.veryWorn ? "giltfade" : "gilt")}
          >
            {book.title}
          </text>
        </>
      )}
      {book.extra}
    </>
  );
}

/** A paperback turned to show its page edges, a little hollow in the middle as fore-edges are. */
function PageEdges({ book }: { book: Book }) {
  const { left: L, right: R, top: T, bottom: B, colour } = book;
  const middle = (T + B) / 2;
  const centre = (L + R) / 2;
  return (
    <>
      <rect x={L} y={T} width={R - L} height={B - T} rx={2} fill={colour} />
      <rect
        x={L + 3}
        y={T + BOARD}
        width={R - L - 3}
        height={B - T - 2 * BOARD}
        fill={url("pages")}
      />
      {book.aged && (
        <rect
          x={L + 3}
          y={T + BOARD}
          width={R - L - 3}
          height={B - T - 2 * BOARD}
          fill="#b89a5a"
          opacity={0.16}
        />
      )}
      <path
        d={pageLines(L + 3, R, T + BOARD, B - BOARD, 2.2)}
        fill="none"
        stroke="#a08b60"
        strokeWidth={0.7}
        opacity={0.6}
      />
      <path
        d={`M${L + 3} ${middle} C${centre} ${middle + 3} ${centre} ${middle + 3} ${R} ${middle}`}
        fill="none"
        stroke="#8a7550"
        strokeWidth={0.8}
        opacity={0.35}
      />
      {book.extra}
      <rect
        x={L}
        y={T}
        width={R - L}
        height={B - T}
        rx={2}
        fill="none"
        stroke={shade(colour, 0.62)}
        strokeWidth={1}
      />
    </>
  );
}

/** A torn spine head, corners worn through to the board, scratches, frayed edges with loose
 *  threads, and a crack. (The fading and the rough edges are filters: see `Defs`.) */
function HeavyWear({ book }: { book: Book }) {
  const { left: L, right: R, top: T, bottom: B } = book;
  const w = R - L;
  const h = B - T;
  const x = (across: number) => n(L + w * across);
  const scratches = SCRATCHES.map(
    ([across, down, length, drop]) =>
      `M${x(across)} ${n(T + h * down)} L${n(x(across) + length)} ${n(T + h * down + drop)}`,
  ).join(" ");
  const loose = [threads(L, R, T, -1, 3), threads(L, R, B, 1, 8)];
  return (
    <>
      <path
        d={`M${x(0.5)} ${T} L${x(0.52)} ${T + 5} L${x(0.545)} ${T + 2} L${x(0.56)} ${T} Z`}
        fill="#d9c8a8"
      />
      <path
        d={`M${L} ${T + 13} L${L} ${T + 2} Q${L} ${T} ${L + 2} ${T} L${L + 14} ${T} C${L + 9} ${T + 5} ${L + 4} ${T + 9} ${L} ${T + 13} Z`}
        fill="#b98f6e"
      />
      <path
        d={`M${R} ${B - 14} L${R} ${B - 2} Q${R} ${B} ${R - 2} ${B} L${R - 15} ${B} C${R - 10} ${B - 5} ${R - 4} ${B - 9} ${R} ${B - 14} Z`}
        fill="#b98f6e"
      />
      <path
        d={`M${L} ${B - 8} L${L} ${B - 2} Q${L} ${B} ${L + 2} ${B} L${L + 9} ${B} C${L + 5} ${B - 3} ${L + 2} ${B - 5} ${L} ${B - 8} Z`}
        fill="#b98f6e"
        opacity={0.85}
      />
      <path
        d={`M${L + 4} ${T + 3} L${L + 9} ${T + 1} M${R - 10} ${B - 2} L${R - 4} ${B - 6}`}
        stroke="#7a5a42"
        strokeWidth={0.8}
        opacity={0.7}
      />
      <path
        d={scratches}
        stroke="#f3d9c9"
        strokeWidth={0.9}
        strokeLinecap="round"
        opacity={0.3}
      />
      <path
        d={fray(L, w, T, 1)}
        fill="none"
        stroke="#d9ae97"
        strokeWidth={1}
        opacity={0.45}
      />
      <path
        d={fray(L, w, B, -1)}
        fill="none"
        stroke="#d9ae97"
        strokeWidth={1}
        opacity={0.35}
      />
      {loose.map(({ light, dark }, at) => (
        <Fragment key={at}>
          <path
            d={light}
            fill="none"
            stroke="#c99a84"
            strokeWidth={0.7}
            strokeLinecap="round"
            opacity={0.7}
          />
          <path
            d={dark}
            fill="none"
            stroke="#4a1c13"
            strokeWidth={0.7}
            strokeLinecap="round"
            opacity={0.55}
          />
        </Fragment>
      ))}
      <path
        d={`M${x(0.12)} ${B - 5} C${x(0.3)} ${B - 7} ${x(0.5)} ${B - 4} ${x(0.68)} ${B - 6}`}
        fill="none"
        stroke="#2a0e09"
        strokeWidth={1.2}
        opacity={0.4}
      />
    </>
  );
}

/** The ribbon down a book's front, from the gap above (or the cover's edge) into the gap
 *  below: a satin band with its shadow, a sheen down one side, and dark where it tucks in. */
function RibbonFront({ top, bottom }: { top: number; bottom: number }) {
  const x = RIBBON_X;
  const height = bottom - top;
  const across = n(top + height * 0.22);
  return (
    <>
      <rect
        x={x + 2}
        y={top}
        width={RIBBON_W}
        height={height}
        fill="#1d1f2c"
        opacity={0.32}
        filter={url("ao")}
      />
      <rect
        x={x}
        y={top}
        width={RIBBON_W}
        height={height}
        fill={url("ribbon")}
      />
      <path
        d={`M${x + 3.2} ${top} L${x + 3.2} ${bottom}`}
        stroke="#e7a892"
        strokeWidth={1.3}
        opacity={0.5}
      />
      <path
        d={`M${x + 1} ${across} L${x + RIBBON_W - 1} ${across}`}
        stroke="#fff"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.14}
      />
      <rect
        x={x}
        y={bottom - 3}
        width={RIBBON_W}
        height={3}
        fill="#000"
        opacity={0.28}
      />
    </>
  );
}

/** The ribbon's notched end, lying on the top book's cover and folding over its front edge. */
function RibbonHead() {
  const x = RIBBON_X;
  const edge = 172;
  const back = { x: 0.78 * DX, y: 0.78 * DY };
  const notch = { x: 0.5 * DX, y: 0.5 * DY };
  const d = `M${x} ${edge} L${x + RIBBON_W} ${edge} L${n(x + RIBBON_W + back.x)} ${n(edge + back.y)} L${n(x + RIBBON_W / 2 + notch.x)} ${n(edge + notch.y)} L${n(x + back.x)} ${n(edge + back.y)} Z`;
  return (
    <>
      <path
        d={d}
        transform="translate(2 1)"
        fill="#1d1f2c"
        opacity={0.28}
        filter={url("ao")}
      />
      <path d={d} fill="#b8654f" />
      <path
        d={`M${x + 3.2} ${edge} L${n(x + 3.2 + back.x * 0.9)} ${n(edge + back.y * 0.9)}`}
        stroke="#f0b7a2"
        strokeWidth={1.2}
        opacity={0.5}
      />
      <path
        d={`M${x} ${edge} L${x + RIBBON_W} ${edge}`}
        stroke="#e39b83"
        strokeWidth={1.2}
        opacity={0.8}
      />
    </>
  );
}

/** The ribbon lying on the table, curled into the uli coil, with its shadow and sheen. */
function RibbonTable() {
  const line = {
    d: RIBBON_ON_TABLE,
    fill: "none",
    strokeLinejoin: "round" as const,
  };
  return (
    <>
      <g transform="translate(2 3)" opacity={0.2} filter={url("ao")}>
        <path
          {...line}
          transform={FLAT_ON_TABLE}
          stroke="#1d1f2c"
          strokeWidth={RIBBON_W}
        />
      </g>
      <path
        {...line}
        transform={FLAT_ON_TABLE}
        stroke="#a5553f"
        strokeWidth={RIBBON_W}
      />
      <path
        {...line}
        transform={`translate(-3.2 0) ${FLAT_ON_TABLE}`}
        stroke="#e7a892"
        strokeWidth={1.6}
        opacity={0.45}
      />
      <path
        d={`M${RIBBON_X} 420.5 L${RIBBON_X + RIBBON_W} 420.5`}
        stroke="#e39b83"
        strokeWidth={1.2}
        opacity={0.7}
      />
    </>
  );
}

/** A line of small gilt type on a spine: an author or an edition. */
function SpineText({
  x,
  y,
  size,
  spacing,
  faded = false,
  children,
}: {
  x: number;
  y: number;
  size: number;
  spacing: number;
  faded?: boolean;
  children: ReactNode;
}) {
  const type = { x, ...giltType(size, spacing) };
  const fill = url(faded ? "giltfade" : "gilt");
  return (
    <>
      <text {...type} y={n(y + 0.8)} fill="#000" stroke="#000" opacity={0.3}>
        {children}
      </text>
      <text {...type} y={y} fill={fill} stroke={fill}>
        {children}
      </text>
    </>
  );
}

/** A small gilt uli mark, standing in for a publisher's logo: the coil, a star or the moon,
 *  drawn about (x, y). Lines keep their weight at any scale. */
function Mark({
  kind,
  x,
  y,
  scale = 1,
  faded = false,
}: {
  kind: "coil" | "star" | "moon";
  x: number;
  y: number;
  scale?: number;
  faded?: boolean;
}) {
  const gilt = url(faded ? "giltfade" : "gilt");
  const place = `translate(${x} ${y}) scale(${scale})`;
  if (kind === "moon") {
    return (
      <path
        transform={place}
        d="M5 -10 C-9 -9 -9 9 5 10 C-2 5 -2 -5 5 -10 Z"
        fill={gilt}
      />
    );
  }
  return (
    <path
      transform={place}
      d={
        kind === "coil"
          ? COIL
          : "M0 -8 L0 8 M-8 0 L8 0 M-5.5 -5.5 L5.5 5.5 M5.5 -5.5 L-5.5 5.5"
      }
      fill="none"
      stroke={gilt}
      strokeWidth={n((kind === "coil" ? 2.2 : 2) / scale)}
      strokeLinecap="round"
    />
  );
}

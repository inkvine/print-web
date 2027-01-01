"use client";

import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { INK } from "../(customer)/brand";
import type { SignInFrameProps } from "./frame";

/* The mark's vine, drawn big. One freehand line comes in from the page's edge and winds into
   the coil; a second leaves the coil and runs the form: under the title, then under each
   field, turning at the ends like a vine on a wall, and stops in the mark's drop of dye. The
   fields have no boxes; the line is their edge.

   The line follows the form as it is laid out, so it's drawn in the browser from where the
   title and each field actually sit ([data-vine] and every input), and redrawn when they
   move. On a wide screen the coil sits to the left of the form; on a narrow one, above it. */

const COIL: [number, number][] = [
  [0, 0], [0, -4], [6, -4], [6, 1], [6, 8], [-6, 8], [-6, 0], [-6, -10],
  [12, -12], [13, 1], [14, 13], [-10, 15], [-12, 1], [-14, -16], [18, -18], [20, 2],
];

const LEAF = "M0 0 C-7 -1 -12 -6 -14 -13 C-7 -12 -2 -7 0 0 Z";

type Leaf = { x: number; y: number; scale: number; rotate: number };

type Drawing = {
  coil: string;
  run: string;
  /** Each line on its own (the title's, then each field's), to draw a focused field's thicker. */
  segments: string[];
  leaves: Leaf[];
  drop: { x: number; y: number; r: number };
  wide: boolean;
};

const round = (n: number) => Math.round(n * 10) / 10;

/** A small, steady waver, so a long line reads as drawn rather than ruled. */
const waver = (i: number) => (((i * 37) % 7) - 3) * 0.8;

function drawVine({
  width,
  left,
  lines,
  wide,
}: {
  width: number;
  left: number;
  lines: number[];
  wide: boolean;
}): Drawing {
  const y0 = lines[0];
  const scale = wide ? 8.5 : 3.2;
  // Wide: the coil to the left of the form, kept on screen. Narrow: above it, at the right.
  const cx = wide ? Math.max(-340, -left + 140) : width - 56;
  // Narrow, the coil stays above everything in the column (an invitation's address too).
  const cy = wide ? y0 + 150 : Math.min(y0 - 140, -90);
  const at = (i: number) => `${round(cx + COIL[i][0] * scale)} ${round(cy + COIL[i][1] * scale)}`;
  const outer = { x: cx + 20 * scale, y: cy + 2 * scale };
  const edge = -left - 24;

  // Wound inward from the coil's outer end to its centre.
  const spiral = [14, 11, 8, 5, 2]
    .map((i) => `C${at(i)} ${at(i - 1)} ${at(i - 2)}`)
    .join(" ");
  const coil = wide
    ? `M${round(edge)} ${round(y0 + 440)} C${round(cx - 140)} ${round(y0 + 450)} ${round(cx + 60)} ${round(cy + 250)} ${round(outer.x)} ${round(outer.y)} ${spiral}`
    : `M${round(edge)} ${round(cy + 48)} C${round(width * 0.2)} ${round(cy + 54)} ${round(width * 0.5)} ${round(cy + 42)} ${round(outer.x)} ${round(outer.y)} ${spiral}`;

  // Wide, the run comes in from the left and the title's line runs left to right; narrow, it
  // comes down the right-hand margin and the title's line runs right to left.
  const turn = wide ? 44 : 20;
  const toRight = (i: number) => (i % 2 === 0) === wide;
  let run = wide
    ? `M${round(outer.x)} ${round(outer.y)} C${round(outer.x + 60)} ${round(outer.y - 10)} -60 ${round(y0 + 6)} 0 ${round(y0)}`
    : `M${round(outer.x)} ${round(outer.y)} C${round(outer.x + 20)} ${round(outer.y + 50)} ${width + 30} ${round(y0 - 30)} ${width} ${round(y0)}`;

  // Every line runs the full width, edge to edge with its field; the turns and the last
  // line's curl into the drop happen outside the column.
  const curl = wide ? 24 : 12;
  const segments: string[] = [];
  lines.forEach((y, i) => {
    const last = i === lines.length - 1;
    const right = toRight(i);
    const from = right ? 0 : width;
    const to = right ? width : 0;
    const pull = (to - from) / 3;
    const line = `C${round(from + pull)} ${round(y + waver(i))} ${round(to - pull)} ${round(y - waver(i))} ${round(to)} ${round(y)}`;
    segments.push(`M${from} ${round(y)} ${line}`);
    run += ` ${line}`;
    if (!last) {
      const next = lines[i + 1];
      const side = right ? width + turn : -turn;
      run += ` C${side} ${round(y)} ${side} ${round(next)} ${round(to)} ${round(next)}`;
    } else if (lines.length > 1) {
      const s = right ? 1 : -1;
      run += ` C${round(to + curl * s)} ${round(y + 1)} ${round(to + (curl + 6) * s)} ${round(y - 14)} ${round(to + curl * s)} ${round(y - 24)}`;
    }
  });

  const lastY = lines[lines.length - 1];
  const lastRight = toRight(lines.length - 1);
  const alone = lines.length === 1;
  // At a lone title's end, on its line; otherwise at the top of the curl.
  const reach = alone ? 12 : curl + 1;
  const endX = lastRight ? width + reach : -reach;

  const leaves: Leaf[] = wide
    ? [
        { x: cx + 188, y: cy + 142, scale: 4.2, rotate: -30 },
        { x: cx + 272, y: cy - 82, scale: 3, rotate: 200 },
        { x: cx - 210, y: cy + 265, scale: 3.4, rotate: 20 },
      ]
    : [{ x: cx - 150, y: cy + 46, scale: 2.6, rotate: 200 }];

  return {
    coil,
    run,
    segments,
    leaves,
    drop: { x: endX, y: alone ? lastY : lastY - 33, r: wide ? 7 : 5.5 },
    wide,
  };
}

function Drop({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      d={`M${x} ${y - r * 1.1} C${x + r} ${y - r * 0.2} ${x + r * 0.9} ${y + r} ${x} ${y + r} C${x - r * 0.9} ${y + r} ${x - r} ${y - r * 0.2} ${x} ${y - r * 1.1} Z`}
      fill={INK.ochre}
    />
  );
}

/** The column the vine runs through: draws the line from where its title and fields sit. */
function VineRun({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const anchors = useRef<HTMLElement[]>([]);
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const [focused, setFocused] = useState<number | null>(null);

  useLayoutEffect(() => {
    const column = ref.current;
    if (!column) return;
    const wide = window.matchMedia("(min-width: 1024px)");

    const draw = () => {
      const box = column.getBoundingClientRect();
      anchors.current = Array.from(
        column.querySelectorAll<HTMLElement>('[data-vine], [data-slot="input"]'),
      ).filter((anchor) => anchor.getClientRects().length > 0);
      const lines = anchors.current.map((anchor) => {
          const rect = anchor.getBoundingClientRect();
          // Under the title, a little below its last line; under a field, on its edge.
        return anchor.dataset.vine === "title" ? rect.bottom - box.top + 12 : rect.bottom - box.top - 1;
      });
      setDrawing(
        lines.length
          ? drawVine({ width: box.width, left: box.left, lines, wide: wide.matches })
          : null,
      );
    };

    // A focused field's line is drawn thicker, along the vine itself, so the emphasis keeps
    // the line's own shape and ends where it does.
    const focusIn = (event: FocusEvent) => {
      const index = anchors.current.indexOf(event.target as HTMLElement);
      setFocused(index >= 0 ? index : null);
    };
    const focusOut = () => setFocused(null);

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(column);
    wide.addEventListener("change", draw);
    window.addEventListener("resize", draw);
    column.addEventListener("focusin", focusIn);
    column.addEventListener("focusout", focusOut);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", draw);
      window.removeEventListener("resize", draw);
      column.removeEventListener("focusin", focusIn);
      column.removeEventListener("focusout", focusOut);
    };
  }, []);

  return (
    <div ref={ref} data-drawn={drawing ? "" : undefined} className={cn("relative", className)}>
      {drawing ? (
        <svg
          aria-hidden
          width={1}
          height={1}
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
        >
          <path
            d={drawing.coil}
            fill="none"
            stroke="currentColor"
            strokeWidth={drawing.wide ? 3.2 : 2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={drawing.run}
            fill="none"
            stroke="currentColor"
            strokeWidth={drawing.wide ? 2.4 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {drawing.leaves.map((leaf) => (
            <path
              key={`${leaf.x},${leaf.y}`}
              d={LEAF}
              transform={`translate(${round(leaf.x)} ${round(leaf.y)}) rotate(${leaf.rotate}) scale(${leaf.scale})`}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.9}
              strokeWidth={2.2 / leaf.scale}
              strokeLinejoin="round"
            />
          ))}
          {focused !== null && drawing.segments[focused] ? (
            <path
              d={drawing.segments[focused]}
              fill="none"
              stroke="currentColor"
              strokeWidth={drawing.wide ? 4.4 : 3.8}
              strokeLinecap="round"
            />
          ) : null}
          <Drop {...drawing.drop} />
        </svg>
      ) : null}
      {children}
    </div>
  );
}

/**
 * The store's sign-in card, which is no card: the title and the form on the page, with the
 * vine running under them. An invitation is addressed above the title (`lines`: to, from,
 * as). Stamps are left off: clay doesn't show on the deep sage, and the drop ends the line.
 */
export function VineSheet({
  title,
  children,
  footer,
  lines,
  className,
}: SignInFrameProps & {
  /** Typed rows above the title, as [label, value]. */
  lines?: [string, ReactNode][];
  className?: string;
}) {
  return (
    <VineRun className={cn("vine-sheet w-full", className)}>
      {lines?.length ? (
        <dl className="mb-8 grid grid-cols-[52px_minmax(0,1fr)] gap-x-3 gap-y-1.5 font-typed text-sm sm:grid-cols-[64px_minmax(0,1fr)]">
          {lines.map(([label, value]) => (
            <Fragment key={label}>
              <dt className="tracking-[0.08em] text-muted-foreground">{label}</dt>
              <dd className="break-words">{value}</dd>
            </Fragment>
          ))}
        </dl>
      ) : null}
      <h1
        data-vine="title"
        className="text-[34px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[44px] lg:text-[54px]"
      >
        {title}
      </h1>
      <div className="mt-9 flex flex-col gap-5">{children}</div>
      {footer ? (
        <div className="mt-9 flex flex-col gap-1.5 text-[15px] [&_a]:font-bold [&_a]:underline [&_a]:decoration-[1.5px] [&_a]:underline-offset-4">
          {footer}
        </div>
      ) : null}
    </VineRun>
  );
}

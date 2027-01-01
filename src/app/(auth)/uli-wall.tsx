import type { ReactNode } from "react";
import Link from "next/link";
import { ApiStatusBanner } from "@/components/api-status-banner";
import { BRAND } from "@/lib/business";
import { cn } from "@/lib/utils";
import { INK, InkvineMark, Wordmark } from "../(customer)/brand";

/* Big freehand uli motifs in pale lines, as uli was painted on compound walls: a coil, a star
   with dotted tips, a moon, a vine with leaves, rows of dots (one ochre) and bands of
   triangles. Drawn twice, for a wide screen and a phone; decoration only, faded to half so the
   wall stays in the background behind the card. The lines take the drawing's `color`: pale on
   the readers' ink wall, ink on the staff pages' paper (the same wall, seen from behind). */

const PALE = INK.sage;

function Coil({
  x,
  y,
  scale,
  opacity = 0.16,
}: {
  x: number;
  y: number;
  scale: number;
  opacity?: number;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 0 C0 -4 6 -4 6 1 C6 8 -6 8 -6 0 C-6 -10 12 -12 13 1 C14 13 -10 15 -12 1 C-14 -16 18 -18 20 2"
      fill="none"
      stroke="currentColor"
      strokeOpacity={opacity}
      strokeWidth={3 / scale}
      strokeLinecap="round"
    />
  );
}

function Star({
  x,
  y,
  r,
  width = 3,
}: {
  x: number;
  y: number;
  r: number;
  width?: number;
}) {
  const arms: [number, number][] = [
    [1, 0],
    [0, 1],
    [0.7, 0.7],
    [0.7, -0.7],
  ];
  const tips: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  return (
    <>
      <path
        d={arms
          .map(
            ([c, s]) => `M${x - r * c} ${y - r * s} L${x + r * c} ${y + r * s}`,
          )
          .join(" ")}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.16}
        strokeWidth={width}
        strokeLinecap="round"
      />
      {tips.map(([c, s]) => (
        <circle
          key={`${c},${s}`}
          cx={x + r * 1.18 * c}
          cy={y + r * 1.18 * s}
          r={r * 0.07}
          fill="currentColor"
          fillOpacity={0.2}
        />
      ))}
    </>
  );
}

function Moon({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      d={`M${x + r * 0.5} ${y - r} C${x - r} ${y - r * 0.9} ${x - r} ${y + r * 0.9} ${x + r * 0.5} ${y + r} C${x - r * 0.15} ${y + r * 0.5} ${x - r * 0.15} ${y - r * 0.5} ${x + r * 0.5} ${y - r} Z`}
      fill="none"
      stroke="currentColor"
      strokeOpacity={0.13}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  );
}

function Leaf({
  x,
  y,
  scale,
  rotate,
}: {
  x: number;
  y: number;
  scale: number;
  rotate: number;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      d="M0 0 C-7 -1 -12 -6 -14 -13 C-7 -12 -2 -7 0 0 Z"
      fill="none"
      stroke="currentColor"
      strokeOpacity={0.16}
      strokeWidth={2.4 / scale}
      strokeLinejoin="round"
    />
  );
}

function Triangles({
  x,
  y,
  count,
  size,
  opacity = 0.13,
}: {
  x: number;
  y: number;
  count: number;
  size: number;
  opacity?: number;
}) {
  const d = Array.from(
    { length: count },
    (_, i) =>
      `M${x + i * size} ${y} L${x + i * size + size / 2} ${y - size * 0.8} L${x + (i + 1) * size} ${y}`,
  ).join(" ");
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeOpacity={opacity}
      strokeWidth={2.4}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

function Dots({
  points,
  r = 4,
  ochre,
}: {
  points: [number, number][];
  r?: number;
  ochre?: number;
}) {
  return (
    <>
      {points.map(([cx, cy], index) => (
        <circle
          key={`${cx},${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={index === ochre ? INK.ochre : "currentColor"}
          fillOpacity={index === ochre ? 0.75 : 0.22}
        />
      ))}
    </>
  );
}

type WallProps = { color?: string; className?: string };

export function WideWall({ color = PALE, className }: WallProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        "pointer-events-none absolute inset-0 hidden size-full opacity-50 sm:block",
        className,
      )}
      style={{ color }}
    >
      <path
        d="M-30 690 C150 600 330 760 520 660 S880 520 1060 610 S1330 760 1480 600"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.14}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d="M-30 150 C120 210 240 120 380 170"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.1}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Coil x={210} y={300} scale={9.5} />
      <Coil x={1300} y={760} scale={4.2} opacity={0.12} />
      <Star x={1235} y={250} r={120} />
      <Moon x={150} y={690} r={92} />
      <Leaf x={520} y={660} scale={5} rotate={-20} />
      <Leaf x={1060} y={610} scale={4.5} rotate={160} />
      <Leaf x={860} y={556} scale={3.6} rotate={40} />
      <Triangles x={1040} y={880} count={9} size={34} />
      <Triangles x={-10} y={70} count={7} size={30} opacity={0.1} />
      <Dots
        points={[
          [1060, 95],
          [1084, 82],
          [1110, 76],
          [1136, 80],
        ]}
        r={4.5}
        ochre={3}
      />
      <Dots
        points={Array.from({ length: 9 }, (_, i) => [
          120 + i * 46,
          742 - (22 * ((i % 4) - 1.5) ** 2) / 2,
        ])}
        r={3.5}
        ochre={4}
      />
    </svg>
  );
}

export function PhoneWall({ color = PALE, className }: WallProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 390 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-[300px] w-full opacity-50 sm:hidden",
        className,
      )}
      style={{ color }}
    >
      <path
        d="M-20 240 C80 190 160 280 250 220 S360 170 410 210"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.14}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Coil x={70} y={120} scale={4.2} />
      <Star x={320} y={96} r={52} width={2.4} />
      <Leaf x={250} y={220} scale={3} rotate={-30} />
      <Triangles x={150} y={60} count={5} size={20} opacity={0.12} />
      <Dots
        points={[
          [190, 150],
          [206, 160],
          [224, 166],
          [244, 168],
        ]}
        r={3}
        ochre={3}
      />
    </svg>
  );
}

/** The page signing in happens on: the wall, a slim bar with the mark and the way to the
 *  books, the reader's card in the middle, and what signing in agrees to under it. */
export function UliWall({
  children,
  notice,
}: {
  children: ReactNode;
  notice?: ReactNode;
}) {
  return (
    <>
      <WideWall />
      <PhoneWall />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-[18px]">
        <Link
          href="/"
          aria-label={`${BRAND} home`}
          className="flex items-center gap-2 text-[var(--ground)]"
        >
          <InkvineMark tone="light" className="size-[26px] sm:size-[30px]" />
          <Wordmark className="text-[21px] sm:text-[24px]" />
        </Link>
        <Link
          href="/books"
          className="inline-flex min-h-11 items-center text-[15px] font-semibold text-[var(--ground)] underline-offset-4 hover:underline"
        >
          Browse books
        </Link>
      </header>
      <main className="relative z-10 flex flex-col items-center gap-[62px] px-3.5 pb-12 pt-6 sm:pt-8">
        <div className="flex w-full max-w-[500px] flex-col items-center">
          <ApiStatusBanner />
          {children}
        </div>
        {notice ? (
          <p className="max-w-[460px] text-balance text-center text-[12.5px] leading-normal text-[color:color-mix(in_srgb,var(--ground)_72%,transparent)] *:[a]:font-semibold *:[a]:text-[var(--ground)] *:[a]:underline *:[a]:underline-offset-4">
            {notice}
          </p>
        ) : null}
      </main>
    </>
  );
}

import { cn } from "@/lib/utils";
import { INK } from "../../brand";
import { PARCEL_STEPS } from "../parcel-status";

/** A stretch of the drawn line between two steps, a little uneven, as a hand draws it. */
function stretch(index: number): string {
  const lift = index % 2 === 0 ? 2.4 : 5.6;
  return `C${100 * index + 33} ${lift} ${100 * index + 66} ${8 - lift} ${100 * (index + 1)} 4`;
}

/**
 * A parcel's progress: Paid, Preparing, Sent, Arrived. Every step is named; the ones done are
 * ink dots joined by a drawn ink line, the one it's at is ringed, and those to come are hollow
 * on a dashed line. Dates sit under the steps that have one.
 */
export function ParcelTrack({
  step,
  dates,
}: {
  step: number;
  dates: (string | null)[];
}) {
  const done = Math.max(0, Math.min(step, PARCEL_STEPS.length - 1));
  const last = PARCEL_STEPS.length - 1;
  const stretches = (from: number, to: number) =>
    Array.from({ length: to - from }, (_, offset) =>
      stretch(from + offset),
    ).join(" ");

  return (
    <div className="relative">
      <svg
        aria-hidden
        viewBox="0 0 300 8"
        preserveAspectRatio="none"
        className="absolute left-[12.5%] top-[5px] h-2 w-3/4 overflow-visible"
      >
        {done < last ? (
          <path
            d={`M${100 * done} 4 ${stretches(done, last)}`}
            fill="none"
            stroke="#a7a3a0"
            strokeWidth={1.5}
            strokeDasharray="3 4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        {done > 0 ? (
          <path
            d={`M0 4 ${stretches(0, done)}`}
            fill="none"
            stroke={INK.ink}
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>
      <ol
        className="relative grid grid-cols-4 text-center"
        aria-label="Progress"
      >
        {PARCEL_STEPS.map((label, index) => {
          const state = index < done ? "done" : index === done ? "now" : "next";
          return (
            <li
              key={label}
              className="relative flex flex-col items-center gap-1.5"
              aria-current={state === "now" ? "step" : undefined}
            >
              <span
                aria-hidden
                className={cn(
                  "size-3.5 rounded-full border-[1.5px]",
                  state === "next"
                    ? "border-[#a7a3a0] bg-card"
                    : "border-foreground bg-foreground",
                  state === "now" &&
                    "shadow-[0_0_0_3px_var(--sheet),0_0_0_4.5px_var(--ink)]",
                )}
              />
              <span
                className={cn(
                  "text-[13px]",
                  state === "next"
                    ? "font-semibold text-muted-foreground"
                    : "font-bold",
                )}
              >
                {label}
                <span className="sr-only">
                  {state === "done"
                    ? ", done"
                    : state === "now"
                      ? ", now"
                      : ", to come"}
                </span>
              </span>
              {dates[index] ? (
                <span className="text-xs text-muted-foreground">
                  {dates[index]}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

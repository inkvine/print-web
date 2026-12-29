import { CONDITION_FOR_BUYERS, isOfferCondition } from "@/lib/condition";
import { Stamp } from "../../brand";

/** The copy's condition, with what it means for a buyer under it: shown, not in a tooltip,
 *  since tooltips don't open on a tap. A pre-loved copy's grade is stamped (`tilt` turns
 *  the stamp); a new one's is printed. */
export function ConditionBadge({
  condition,
  explain = true,
  tilt = -2,
  className,
}: {
  condition?: string | null;
  explain?: boolean;
  tilt?: number;
  className?: string;
}) {
  if (!condition) return null;
  return (
    <div className={className}>
      {condition === "New" ? (
        <span className="badge-new">New</span>
      ) : (
        <Stamp tilt={tilt}>{condition}</Stamp>
      )}
      {explain && isOfferCondition(condition) ? (
        <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
          {CONDITION_FOR_BUYERS[condition]}
        </p>
      ) : null}
    </div>
  );
}

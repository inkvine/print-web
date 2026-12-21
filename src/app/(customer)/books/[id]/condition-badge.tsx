import { CONDITION_FOR_BUYERS, isOfferCondition } from "@/lib/condition";
import { cn } from "@/lib/utils";

/** The copy's condition, with what it means for a buyer under it: shown, not in a tooltip,
 *  since tooltips don't open on a tap. */
export function ConditionBadge({
  condition,
  explain = true,
  className,
}: {
  condition?: string | null;
  explain?: boolean;
  className?: string;
}) {
  if (!condition) return null;
  const isNew = condition === "New";
  return (
    <div className={className}>
      <span
        className={cn(
          "inline-flex items-center border px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.08em]",
          isNew
            ? "border-accent bg-accent text-accent-foreground"
            : "border-border bg-card text-foreground",
        )}
      >
        {condition}
      </span>
      {explain && isOfferCondition(condition) ? (
        <p className="mt-1 text-xs text-muted-foreground">{CONDITION_FOR_BUYERS[condition]}</p>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { StatePicker } from "@/components/address/state-picker";
import { LgaPicker } from "@/components/address/lga-picker";
import { Button } from "@/components/ui/button";
import { deliverToPlace, describeDeliverTo } from "@/lib/deliver-to";
import type { DeliverToPlace } from "@customer/api";

export const DELIVER_TO_STATE_INPUT = "deliver-to-state";

/**
 * "Deliver to Ikeja, Lagos · Change". The pickers open in place, not in a dialog: their
 * lists are drawn in a portal, and a modal dialog would block clicks on them.
 */
export function DeliverToPicker({
  place,
  open,
  onOpenChange,
  onSave,
  saving,
}: {
  place: DeliverToPlace | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (place: { state: string; lga: string }) => void;
  saving: boolean;
}) {
  const [state, setState] = useState(place?.state ?? "");
  const [lga, setLga] = useState(place?.lga ?? "");

  useEffect(() => {
    if (open) {
      setState(place?.state ?? "");
      setLga(place?.lga ?? "");
    }
  }, [open, place]);

  const chosen = deliverToPlace(state, lga);

  if (!open) {
    return (
      <div className="flex items-start gap-1.5 text-sm">
        <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        {place ? (
          <p>
            Deliver to <span className="font-medium">{describeDeliverTo(place)}</span>
            {" · "}
            <button
              type="button"
              onClick={() => onOpenChange(true)}
              className="text-accent underline underline-offset-2 hover:opacity-80"
            >
              Change
            </button>
          </p>
        ) : (
          <p className="text-muted-foreground">
            <button
              type="button"
              onClick={() => onOpenChange(true)}
              className="font-medium text-accent underline underline-offset-2 hover:opacity-80"
            >
              Choose your area
            </button>{" "}
            to see delivery fees and times.
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      className="space-y-3 border border-border bg-background p-3"
      aria-label="Where to deliver"
      onSubmit={(event) => {
        event.preventDefault();
        if (chosen) onSave(chosen);
      }}
    >
      <div className="space-y-1">
        <label htmlFor={DELIVER_TO_STATE_INPUT} className="text-xs font-medium">
          State
        </label>
        <StatePicker
          id={DELIVER_TO_STATE_INPUT}
          state={state}
          onChange={(next) => {
            setState(next);
            if (next !== state) setLga("");
          }}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="deliver-to-lga" className="text-xs font-medium">
          LGA
        </label>
        <LgaPicker id="deliver-to-lga" state={state} lga={lga} onChange={setLga} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!chosen || saving}>
          {saving ? "Updating…" : "Save"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

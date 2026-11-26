"use client";

import { AutocompleteSelect, type AutocompleteOption } from "@/components/autocomplete";
import { isNigerianState, NIGERIAN_STATES, type NigerianState } from "@/lib/address/nigeria";
import { cn } from "@/lib/utils";

// Most people call the FCT "Abuja".
const STATE_OPTIONS: AutocompleteOption[] = NIGERIAN_STATES.map((state) => ({
  value: state,
  label: state,
  keywords: state === "FCT" ? ["Abuja", "Federal Capital Territory"] : undefined,
}));

type StatePickerProps = {
  id: string;
  state: string;
  onChange: (state: NigerianState) => void;
  invalid?: boolean;
  /** Applied to the search input. */
  className?: string;
};

export function StatePicker({ id, state, onChange, invalid = false, className }: StatePickerProps) {
  return (
    <AutocompleteSelect
      id={id}
      placeholder="Search states"
      options={STATE_OPTIONS}
      value={isNigerianState(state) ? state : null}
      onValueChange={(value) => {
        if (value && isNigerianState(value)) onChange(value);
      }}
      noResultsMessage="No state matches"
      inputClassName={cn(className, invalid && "border-destructive")}
    />
  );
}

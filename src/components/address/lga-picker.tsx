"use client";

import { useMemo } from "react";
import { AutocompleteSelect, type AutocompleteOption } from "@/components/autocomplete";
import { isNigerianState } from "@/lib/address/nigeria";
import { NIGERIAN_LGAS } from "@/lib/address/nigerian-lgas";
import { cn } from "@/lib/utils";

type LgaPickerProps = {
  id: string;
  /** Only this state's LGAs are offered. */
  state: string;
  lga: string;
  onChange: (lga: string) => void;
  invalid?: boolean;
  /** Applied to the search input. */
  className?: string;
};

export function LgaPicker({ id, state, lga, onChange, invalid = false, className }: LgaPickerProps) {
  const options = useMemo<AutocompleteOption[]>(
    () =>
      isNigerianState(state)
        ? NIGERIAN_LGAS[state].map((name) => ({ value: name, label: name }))
        : [],
    [state],
  );

  return (
    <AutocompleteSelect
      id={id}
      placeholder={options.length > 0 ? "Search LGAs" : "Choose a state first"}
      options={options}
      value={lga || null}
      onValueChange={(value) => onChange(value ?? "")}
      noResultsMessage="No LGA matches"
      disabled={options.length === 0}
      inputClassName={cn(className, invalid && "border-destructive")}
    />
  );
}

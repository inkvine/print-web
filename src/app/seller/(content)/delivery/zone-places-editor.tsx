"use client";

import { useMemo } from "react";
import { X } from "lucide-react";
import { AutocompleteMultiSelect, type AutocompleteOption } from "@/components/autocomplete";
import { Button } from "@/components/ui/button";
import { isNigerianState, NIGERIAN_STATES, type NigerianState } from "@/lib/address/nigeria";
import { NIGERIAN_LGAS } from "@/lib/address/nigerian-lgas";
import {
  lgaCount,
  listsEveryLga,
  MAX_LGAS_PER_ZONE,
  placeKey,
  type StateRow,
  type ZonePlaces,
} from "./zone-places";

function slug(state: string): string {
  return state.toLowerCase().replace(/\s+/g, "-");
}

function ZoneKindOption({
  checked,
  onSelect,
  title,
  description,
  disabled = false,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg border border-border/70 px-3 py-3 has-[:checked]:border-primary has-[:checked]:bg-muted/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
      <input
        type="radio"
        name="zone-kind"
        className="mt-1"
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
      />
      <span className="space-y-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-sm text-muted-foreground">{description}</span>
      </span>
    </label>
  );
}

function StateRowEditor({
  row,
  takenBy,
  atLgaLimit,
  onChange,
  onRemove,
}: {
  row: StateRow;
  takenBy: Map<string, string>;
  /** The zone already lists MAX_LGAS_PER_ZONE LGAs; only removing is allowed. */
  atLgaLimit: boolean;
  onChange: (row: StateRow) => void;
  onRemove: () => void;
}) {
  const wholeStateZone = takenBy.get(placeKey(row.state, null));
  const lgaOptions = useMemo<AutocompleteOption[]>(
    () =>
      NIGERIAN_LGAS[row.state].map((name) => {
        const zone = takenBy.get(placeKey(row.state, name));
        // An LGA can be in only one zone; move it by editing the zone it's in.
        if (zone) {
          return { value: name, label: name, description: `In your ${zone} zone`, disabled: true };
        }
        if (atLgaLimit && !row.lgas.includes(name)) {
          return { value: name, label: name, disabled: true };
        }
        return { value: name, label: name };
      }),
    [row.state, row.lgas, takenBy, atLgaLimit],
  );
  const coverageName = `zone-coverage-${slug(row.state)}`;

  return (
    <li className="space-y-3 rounded-lg border border-border/70 p-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="min-w-24 font-medium">{row.state}</p>
        <div role="radiogroup" aria-label={`How much of ${row.state}`} className="flex flex-1 flex-wrap gap-x-5 gap-y-1 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={coverageName}
              checked={row.coverage === "all"}
              disabled={wholeStateZone !== undefined}
              onChange={() => onChange({ ...row, coverage: "all" })}
            />
            All of {row.state}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name={coverageName}
              checked={row.coverage === "some"}
              onChange={() => onChange({ ...row, coverage: "some" })}
            />
            Only some LGAs
          </label>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label={`Remove ${row.state}`}
          onClick={onRemove}
        >
          <X />
        </Button>
      </div>

      {wholeStateZone ? (
        <p className="text-xs text-muted-foreground">
          All of {row.state} is in your {wholeStateZone} zone. LGAs you pick here get this
          zone&apos;s fee instead.
        </p>
      ) : null}

      {row.coverage === "some" ? (
        <div className="space-y-1">
          <AutocompleteMultiSelect
            id={`zone-lgas-${slug(row.state)}`}
            label="LGAs"
            placeholder="Search LGAs"
            options={lgaOptions}
            selectedIds={row.lgas}
            onSelectedIdsChange={(lgas) => onChange({ ...row, lgas })}
            noResultsMessage="No LGA matches"
          />
          {row.lgas.length === 0 ? (
            <p className="text-sm text-destructive">
              Pick at least one LGA, or remove {row.state}.
            </p>
          ) : listsEveryLga(row) ? (
            <p className="flex flex-wrap items-center gap-2 text-sm text-destructive">
              That&apos;s every LGA in {row.state}.
              <Button
                type="button"
                variant="link"
                className="h-auto p-0"
                onClick={() => onChange({ ...row, coverage: "all" })}
              >
                Use All of {row.state}
              </Button>
            </p>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

type ZonePlacesEditorProps = {
  value: ZonePlaces;
  onChange: (places: ZonePlaces) => void;
  /** The store's own state starts as "only some LGAs", since that's where local pricing happens. */
  ownState?: string;
  /** Places the seller's other zones already list, by zone name. */
  takenBy: Map<string, string>;
};

/**
 * Picks the places a zone covers, one row per state: all of it, or only some of
 * its LGAs. A zone can instead be the fallback for everywhere the seller's
 * other zones don't list.
 */
export function ZonePlacesEditor({ value, onChange, ownState, takenBy }: ZonePlacesEditorProps) {
  const stateOptions = useMemo<AutocompleteOption[]>(
    () =>
      NIGERIAN_STATES.map((state) => {
        const zone = takenBy.get(placeKey(state, null));
        return {
          value: state,
          label: state,
          keywords: state === "FCT" ? ["Abuja"] : undefined,
          description: zone ? `All of it is in your ${zone} zone` : undefined,
        };
      }),
    [takenBy],
  );

  const newRow = (state: NigerianState): StateRow => ({
    state,
    // Other states are usually priced whole, unless another zone already has all of it.
    coverage: state === ownState || takenBy.has(placeKey(state, null)) ? "some" : "all",
    lgas: [],
  });
  const setRows = (rows: StateRow[]) => onChange({ ...value, rows });
  const lgasListed = lgaCount(value);
  // A seller has at most one fallback zone.
  const fallbackZone = takenBy.get(placeKey(null, null));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <ZoneKindOption
          checked={!value.everywhereElse}
          onSelect={() => onChange({ ...value, everywhereElse: false })}
          title="Specific places"
          description="States you choose, whole or only some of their LGAs."
        />
        <ZoneKindOption
          checked={value.everywhereElse}
          onSelect={() => onChange({ ...value, everywhereElse: true })}
          title="Everywhere else in Nigeria"
          description={
            fallbackZone
              ? `Your ${fallbackZone} zone already covers everywhere else.`
              : "Any place your other zones don't list. You can have one zone like this."
          }
          disabled={fallbackZone !== undefined}
        />
      </div>

      {value.everywhereElse ? null : (
        <>
          <AutocompleteMultiSelect
            id="zone-states"
            label="States"
            placeholder="Add states"
            options={stateOptions}
            selectedIds={value.rows.map((row) => row.state)}
            onSelectedIdsChange={(states) =>
              setRows(
                states.filter(isNigerianState).map(
                  (state) => value.rows.find((row) => row.state === state) ?? newRow(state),
                ),
              )
            }
            noResultsMessage="No state matches"
          />

          {value.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add the states this zone covers, then choose all of each or only some LGAs.
            </p>
          ) : (
            <ul className="space-y-3">
              {value.rows.map((row) => (
                <StateRowEditor
                  key={row.state}
                  row={row}
                  takenBy={takenBy}
                  atLgaLimit={lgasListed >= MAX_LGAS_PER_ZONE}
                  onChange={(next) =>
                    setRows(value.rows.map((other) => (other.state === row.state ? next : other)))
                  }
                  onRemove={() => setRows(value.rows.filter((other) => other.state !== row.state))}
                />
              ))}
            </ul>
          )}

          {lgasListed > 0 ? (
            <p
              className={
                lgasListed > MAX_LGAS_PER_ZONE
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground"
              }
            >
              {lgasListed} of {MAX_LGAS_PER_ZONE} LGAs. For larger areas, use whole states.
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

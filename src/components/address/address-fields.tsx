"use client";

import { LgaPicker } from "@/components/address/lga-picker";
import { StatePicker } from "@/components/address/state-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AddressFieldsValues, NigerianState } from "@/lib/address/nigeria";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

type AddressFieldsProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: UseFormRegister<any>;
  errors: FieldErrors<AddressFieldsValues>;
  stateValue: string;
  onStateChange: (state: NigerianState) => void;
  lgaValue: string;
  onLgaChange: (lga: string) => void;
  showPhone?: boolean;
  phoneRequired?: boolean;
  phoneHelpText?: string;
};

export function AddressFields({
  register,
  errors,
  stateValue,
  onStateChange,
  lgaValue,
  onLgaChange,
  showPhone = true,
  phoneRequired = true,
  phoneHelpText,
}: AddressFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="line1">Street address</Label>
        <Input
          id="line1"
          {...register("line1")}
          autoComplete="address-line1"
          placeholder="House number and street"
          className={errors.line1 ? "border-destructive" : ""}
        />
        {errors.line1 && (
          <p className="text-sm text-destructive">{String(errors.line1.message)}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="line2">Nearest landmark (optional)</Label>
        <Input
          id="line2"
          {...register("line2")}
          placeholder="e.g. Opposite First Bank"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="city">Area or town</Label>
        <Input
          id="city"
          {...register("city")}
          placeholder="e.g. Lekki Phase 1"
          className={errors.city ? "border-destructive" : ""}
        />
        {errors.city && (
          <p className="text-sm text-destructive">{String(errors.city.message)}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <StatePicker
            id="state"
            state={stateValue}
            onChange={(state) => {
              // An LGA belongs to one state, so a new state needs a new LGA.
              if (state !== stateValue) onLgaChange("");
              onStateChange(state);
            }}
            invalid={Boolean(errors.state)}
          />
          {errors.state && (
            <p className="text-sm text-destructive">{String(errors.state.message)}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lga">LGA</Label>
          <LgaPicker
            id="lga"
            state={stateValue}
            lga={lgaValue}
            onChange={onLgaChange}
            invalid={Boolean(errors.lga)}
          />
          {errors.lga && (
            <p className="text-sm text-destructive">{String(errors.lga.message)}</p>
          )}
        </div>
      </div>

      {showPhone && (
        <div className="space-y-2">
          <Label htmlFor="phone_number">
            Phone{phoneRequired ? "" : " (optional)"}
          </Label>
          <Input
            id="phone_number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...register("phone_number")}
            placeholder="08012345678 or +14155552671"
            className={errors.phone_number ? "border-destructive" : ""}
          />
          {phoneHelpText && (
            <p className="text-sm text-muted-foreground">{phoneHelpText}</p>
          )}
          {errors.phone_number && (
            <p className="text-sm text-destructive">{String(errors.phone_number.message)}</p>
          )}
        </div>
      )}
    </div>
  );
}

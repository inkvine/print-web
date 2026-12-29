"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { AddressFields } from "@/components/address/address-fields";
import { LgaPicker } from "@/components/address/lga-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  createUserAddress,
  formatAddressLine,
  readUserAddresses,
  updateUserAddress,
  type UserAddress,
  type UserAddressCreatePayload,
} from "@/lib/api/address";
import type { HttpMethod } from "@/lib/api";
import { apiFetch, apiErrorToast } from "@/lib/api";
import { checkoutKeys } from "@/lib/api/query-keys";
import { readUserProfileCookie } from "@/lib/auth/profile-cookie";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { BaseResponse } from "@/lib/model";
import { cn } from "@/lib/utils";
import {
  userAddressFormSchema,
  type UserAddressFormValues,
} from "@/lib/address/nigeria";
import { LINK } from "../cart/cart-parts";

type PaginatedUserAddresses = {
  data: UserAddress[];
};

/** The address chosen; the saved addresses to choose from; or a new one being added. */
export type AddressPickerMode = "summary" | "picker" | "form";

const OUTLINE_BUTTON =
  "worn-btn border-[1.5px] border-foreground bg-transparent font-bold hover:bg-[var(--surface-hover)] hover:text-foreground";

// Most people order for themselves, so a new address starts from their account's name and phone.
function newAddressValues(): UserAddressFormValues {
  const profile = readUserProfileCookie();
  return {
    label: "",
    recipientName: profile
      ? [profile.firstName, profile.lastName].filter(Boolean).join(" ")
      : "",
    phoneNumber: profile?.phoneNumber ?? "",
    line1: "",
    line2: "",
    city: "",
    state: "Lagos",
    lga: "",
    postalCode: "",
  };
}

function toPayload(values: UserAddressFormValues): UserAddressCreatePayload {
  return {
    label: values.label || null,
    recipientName: values.recipientName,
    phoneNumber: values.phoneNumber,
    line1: values.line1,
    line2: values.line2 || null,
    city: values.city,
    state: values.state,
    lga: values.lga,
    postalCode: values.postalCode || null,
    countryCode: "NG",
    isDefault: true,
  };
}

/** Who it's for, where, and the phone a courier calls. */
function AddressLines({ address }: { address: UserAddress }) {
  return (
    <div className="flex flex-col gap-1.5 text-[15px]">
      <p>
        <span className="font-bold">
          {address.label || address.recipientName}
        </span>
        {address.label ? (
          <span className="text-muted-foreground">
            {" "}
            · {address.recipientName}
          </span>
        ) : null}
        {address.isDefault ? (
          <span className="text-muted-foreground"> · Default</span>
        ) : null}
      </p>
      <p className="flex gap-2">
        <MapPin
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span>{formatAddressLine(address)}</span>
      </p>
      {address.phoneNumber ? (
        <p className="flex gap-2">
          <Phone
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <span>{address.phoneNumber}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Addresses saved before LGAs were collected are asked for one at checkout. */
function AddLgaPrompt({ address }: { address: UserAddress }) {
  const queryClient = useQueryClient();
  const [lga, setLga] = useState("");

  const mutation = useMutation({
    mutationFn: async (value: string) => {
      const { endpoint, method, body } = updateUserAddress(address.id, {
        lga: value,
      });
      return apiFetch<BaseResponse<UserAddress>>(endpoint, {
        method: method as HttpMethod,
        body,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [readUserAddresses()] });
      queryClient.invalidateQueries({ queryKey: checkoutKeys.allQuotes });
      toast.success("LGA saved");
    },
    onError: (err: Error) => {
      apiErrorToast(err, "Could not save the LGA");
    },
  });

  return (
    <div className="notice mt-4 p-4 text-sm">
      <Label htmlFor="checkout-lga">
        Which LGA in {address.state} is this address in?
      </Label>
      <p className="mt-1 text-muted-foreground">
        Stores price delivery by LGA.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <LgaPicker
          id="checkout-lga"
          state={address.state}
          lga={lga}
          onChange={setLga}
          className="w-[240px] bg-background"
        />
        <Button
          type="button"
          className="worn-btn font-bold"
          disabled={!lga || mutation.isPending}
          onClick={() => mutation.mutate(lga)}
        >
          {mutation.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}

function AddressOption({
  address,
  selected,
  onSelect,
}: {
  address: UserAddress;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "field worn-chip w-full p-4 text-left transition-colors hover:bg-[var(--surface-hover)]",
        selected && "border-foreground ring-1 ring-foreground",
      )}
    >
      <AddressLines address={address} />
    </button>
  );
}

function InlineAddressForm({
  onCreated,
  onCancel,
  canCancel = true,
}: {
  onCreated: (address: UserAddress) => void;
  onCancel: () => void;
  canCancel?: boolean;
}) {
  const queryClient = useQueryClient();
  const listKey = [readUserAddresses()];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserAddressFormValues>({
    resolver: zodResolver(userAddressFormSchema),
    defaultValues: newAddressValues(),
  });

  const mutation = useMutation({
    mutationFn: async (values: UserAddressFormValues) => {
      const { endpoint, method, body } = createUserAddress(toPayload(values));
      return apiFetch<BaseResponse<UserAddress>>(endpoint, {
        method: method as HttpMethod,
        body,
      });
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: listKey });
      toast.success("Address saved");
      onCreated(response.data);
    },
    onError: (err: Error) => {
      apiErrorToast(err, "Could not save address");
    },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="space-y-4"
    >
      <p className="text-sm text-muted-foreground">
        Where should the books go? It&apos;s saved for next time.
      </p>
      <div className="space-y-2">
        <Label htmlFor="checkout-recipientName">Recipient name</Label>
        <Input
          id="checkout-recipientName"
          {...register("recipientName")}
          placeholder="Full name"
          className={errors.recipientName ? "border-destructive" : ""}
        />
        {errors.recipientName ? (
          <p className="text-sm text-destructive">
            {errors.recipientName.message}
          </p>
        ) : null}
      </div>

      <AddressFields
        register={register}
        errors={errors}
        stateValue={watch("state")}
        onStateChange={(state) =>
          setValue("state", state, { shouldValidate: true })
        }
        lgaValue={watch("lga")}
        onLgaChange={(lga) =>
          setValue("lga", lga, { shouldValidate: lga !== "" })
        }
        phoneHelpText="Delivery phone for couriers."
      />

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        {canCancel ? (
          <Button
            type="button"
            variant="outline"
            className={OUTLINE_BUTTON}
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          className="worn-btn font-bold"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Saving…" : "Save and use"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Checkout's first step, on its own sheet: where the books go. The address chosen, with
 * Change; the saved ones to choose from; or a form for a new one, which is where a customer
 * with none starts. Checkout holds the mode, so a store that can't deliver can open the
 * choice from further down.
 */
export function CheckoutAddressPicker({
  heading,
  selectedId,
  onSelectedIdChange,
  mode,
  onModeChange,
}: {
  heading: ReactNode;
  selectedId: string | null;
  onSelectedIdChange: (id: string | null) => void;
  mode: AddressPickerMode;
  onModeChange: (mode: AddressPickerMode) => void;
}) {
  const { data, isLoading, error } = useApiQuery<PaginatedUserAddresses>(
    [readUserAddresses()],
    readUserAddresses(),
  );
  const addresses = useMemo(() => data?.data ?? [], [data]);

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedId) ?? null,
    [addresses, selectedId],
  );

  useEffect(() => {
    if (addresses.length === 0 || selectedId) return;
    const defaultAddress =
      addresses.find((address) => address.isDefault) ?? addresses[0];
    if (defaultAddress) onSelectedIdChange(defaultAddress.id);
  }, [addresses, onSelectedIdChange, selectedId]);

  useEffect(() => {
    if (!isLoading && !error && addresses.length === 0) onModeChange("form");
  }, [addresses.length, error, isLoading, onModeChange]);

  function selectAddress(id: string) {
    onSelectedIdChange(id);
    onModeChange("summary");
  }

  const action = (label: string, next: AddressPickerMode) => (
    <button
      type="button"
      onClick={() => onModeChange(next)}
      className={cn(
        LINK,
        "font-[family-name:var(--font-storefront-sans)] text-sm normal-case tracking-normal",
      )}
    >
      {label}
    </button>
  );

  let body: ReactNode;
  if (isLoading) {
    body = (
      <div className="space-y-2" aria-busy>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-4 w-32" />
      </div>
    );
  } else if (error) {
    body = (
      <p className="text-sm text-destructive">
        Could not load your saved addresses. Refresh to try again, or add a new
        address.
      </p>
    );
  } else if (mode === "picker") {
    body = (
      <div
        role="radiogroup"
        aria-label="Saved addresses"
        className="grid gap-3"
      >
        {addresses.map((address) => (
          <AddressOption
            key={address.id}
            address={address}
            selected={selectedId === address.id}
            onSelect={() => selectAddress(address.id)}
          />
        ))}
      </div>
    );
  } else if (mode === "form") {
    body = (
      <InlineAddressForm
        canCancel={addresses.length > 0}
        onCancel={() => onModeChange(selectedAddress ? "summary" : "picker")}
        onCreated={(address) => {
          onSelectedIdChange(address.id);
          onModeChange("summary");
        }}
      />
    );
  } else {
    body = selectedAddress ? (
      <>
        <AddressLines address={selectedAddress} />
        {!selectedAddress.lga ? (
          <AddLgaPrompt key={selectedAddress.id} address={selectedAddress} />
        ) : null}
      </>
    ) : null;
  }

  return (
    <section
      id="deliver-to"
      className="sheet scroll-mt-28 px-4 pb-5 pt-[18px] sm:px-6"
      aria-labelledby="deliver-to-heading"
    >
      <div className="typed-label rule-double flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
        <h2 id="deliver-to-heading" className="text-foreground">
          {heading}
        </h2>
        {!isLoading && !error ? (
          mode === "summary" && addresses.length > 0 ? (
            action("Change", "picker")
          ) : mode === "picker" ? (
            <span className="flex flex-wrap gap-x-4">
              {action("Add a new address", "form")}
              {selectedAddress ? action("Cancel", "summary") : null}
            </span>
          ) : null
        ) : null}
      </div>
      <div className="mt-3.5">{body}</div>
    </section>
  );
}

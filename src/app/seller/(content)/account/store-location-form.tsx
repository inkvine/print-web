"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AddressFields } from "@/components/address/address-fields";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { HttpMethod } from "@/lib/api";
import { apiFetch, apiErrorToast } from "@/lib/api";
import {
  createStoreAddress,
  readStoreAddresses,
  updateStoreAddress,
  type StoreAddress,
  type StoreAddressCreatePayload,
} from "@/lib/api/address";
import {
  storeLocationFormSchema,
  type StoreLocationFormValues,
} from "@/lib/address/nigeria";

function emptyFormValues(): StoreLocationFormValues {
  return {
    label: "",
    phoneNumber: "",
    line1: "",
    line2: "",
    city: "",
    state: "Lagos",
    lga: "",
    postalCode: "",
    pickupEnabled: false,
  };
}

function toFormValues(address: StoreAddress): StoreLocationFormValues {
  return {
    label: address.label,
    phoneNumber: address.phoneNumber ?? "",
    line1: address.line1,
    line2: address.line2 ?? "",
    city: address.city,
    state: address.state as StoreLocationFormValues["state"],
    lga: address.lga ?? "",
    postalCode: address.postalCode ?? "",
    pickupEnabled: address.pickupEnabled,
  };
}

function toPayload(values: StoreLocationFormValues): StoreAddressCreatePayload {
  return {
    label: values.label,
    phoneNumber: values.phoneNumber || null,
    line1: values.line1,
    line2: values.line2 || null,
    city: values.city,
    state: values.state,
    lga: values.lga,
    postalCode: values.postalCode || null,
    countryCode: "NG",
    pickupEnabled: values.pickupEnabled,
  };
}

export function StoreLocationForm({
  editing,
  onCancel,
}: {
  editing: StoreAddress | null;
  onCancel: () => void;
}) {
  const queryClient = useQueryClient();
  const listKey = [readStoreAddresses({ page: 1, size: 20 })];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StoreLocationFormValues>({
    resolver: zodResolver(storeLocationFormSchema),
    defaultValues: editing ? toFormValues(editing) : emptyFormValues(),
  });

  const mutation = useMutation({
    mutationFn: async (values: StoreLocationFormValues) => {
      const payload = toPayload(values);
      if (editing) {
        const { endpoint, method, body } = updateStoreAddress(editing.id, payload);
        return apiFetch(endpoint, { method: method as HttpMethod, body });
      }
      const { endpoint, method, body } = createStoreAddress(payload);
      return apiFetch(endpoint, { method: method as HttpMethod, body });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: listKey });
      toast.success(editing ? "Location updated" : "Location added");
      onCancel();
    },
    onError: (err: Error) => {
      apiErrorToast(err, "Failed to save location");
    },
  });

  // Rendered inside a dialog that mounts it fresh each time it opens.
  return (
    <>
      <DialogHeader>
        <DialogTitle>{editing ? "Edit location" : "Add location"}</DialogTitle>
        <DialogDescription>
          {editing
            ? "Update this store or warehouse address."
            : "Add a physical location for your storefront."}
        </DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="mt-4 space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor="label">Location name</Label>
          <Input
            id="label"
            autoFocus
            {...register("label")}
            placeholder="Main store, Warehouse"
            className={errors.label ? "border-destructive" : ""}
          />
          {errors.label && (
            <p className="text-sm text-destructive">{errors.label.message}</p>
          )}
        </div>

        <AddressFields
          register={register}
          errors={errors}
          stateValue={watch("state")}
          onStateChange={(state) => setValue("state", state, { shouldValidate: true })}
          lgaValue={watch("lga")}
          onLgaChange={(lga) => setValue("lga", lga, { shouldValidate: lga !== "" })}
          phoneRequired={false}
          phoneHelpText="Contact phone for this location."
        />

        <label className="flex items-start gap-3 rounded-lg border border-border/70 px-3 py-3">
          <input
            type="checkbox"
            className="mt-1"
            {...register("pickupEnabled")}
          />
          <span className="space-y-1">
            <span className="block text-sm font-medium">
              Offer pickup at this location
            </span>
            <span className="block text-sm text-muted-foreground">
              Only one location per storefront can accept pickup orders.
            </span>
          </span>
        </label>

        <DialogFooter className="pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : editing ? "Save changes" : "Add location"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

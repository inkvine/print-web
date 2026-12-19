"use client";

import { useStoreId, useIsOwner } from "@/lib/auth/context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, apiErrorToast } from "@/lib/api";
import { Store, readStoreById, updateStore } from "@/lib/api/store";
import type { HttpMethod } from "@/lib/api";
import { toast } from "sonner";
import { StoreDetailsForm } from "./store-details-form";
import { StoreLocationsList } from "./store-locations-list";
import { LegalEntityForm } from "./legal-entity-form";
import { PayoutAccountPanel } from "./payout-account-panel";
import { OnboardingAccessPanel } from "./onboarding-access-panel";
import type { BaseResponse } from "@/lib/model";

export default function StoreAccountPage() {
  const storeId = useStoreId();
  const isOwner = useIsOwner();
  const queryClient = useQueryClient();

  const storeKey = ["store", storeId] as const;

  const { data, isLoading, error } = useQuery({
    queryKey: storeKey,
    queryFn: () => apiFetch(readStoreById(storeId!)) as Promise<BaseResponse<Store>>,
    enabled: !!storeId,
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { name?: string; description?: string | null; logo?: string | null; status?: string }) => {
      const { endpoint, method, body } = updateStore(storeId!, payload);
      return apiFetch(endpoint, { method: method as HttpMethod, body });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: storeKey });
      toast.success("Storefront details updated");
    },
    onError: (err: Error) => {
      apiErrorToast(err, "Failed to update storefront");
    },
  });

  const store = data?.data;

  if (!storeId) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">No seller context. Switch to a storefront to manage its details.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="space-y-4">
        <p className="text-destructive">Failed to load storefront details.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-muted-foreground">Manage your storefront details.</p>
      </div>

      {isOwner ? (
        <StoreDetailsForm
          store={store}
          onSubmit={(values) =>
            updateMutation.mutate({ ...values, logo: values.logo || null })
          }
          isPending={updateMutation.isPending}
        />
      ) : (
        <div className="rounded-lg border bg-muted/30 p-4 text-muted-foreground">
          Only the storefront owner can edit these details. You can view them below.
          <dl className="mt-3 grid gap-1 text-sm">
            <div>
              <dt className="font-medium text-foreground">Name</dt>
              <dd>{store.name}</dd>
            </div>
            {store.description && (
              <div>
                <dt className="font-medium text-foreground">Description</dt>
                <dd>{store.description}</dd>
              </div>
            )}
            <div>
              <dt className="font-medium text-foreground">Status</dt>
              <dd>{store.status}</dd>
            </div>
          </dl>
        </div>
      )}

      <StoreLocationsList />

      {/* Ids for the visibility banner's links. */}
      <section id="business" className="scroll-mt-4">
        <LegalEntityForm />
      </section>

      <section id="payouts" className="scroll-mt-4">
        <PayoutAccountPanel storeName={store.name} />
      </section>

      {isOwner ? <OnboardingAccessPanel /> : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { BRAND } from "@/lib/business";
import { POLICY_PATHS } from "@/content/policies";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateStoreForm } from "@/components/stores/store-create-form";
import { useConfirm } from "@/components/confirm-dialog-provider";
import { useAuth } from "@/lib/auth/context";
import { logout } from "@/lib/auth/logout";
import { apiErrorToast, apiFetch } from "@/lib/api";
import { deleteUser } from "@/lib/api/user";

export default function AccountPage() {
  const confirm = useConfirm();
  const { session } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDeleteAccount() {
    if (!session) return;

    const confirmed = await confirm({
      title: "Delete your account?",
      description:
        "This closes your account and signs you out everywhere. Your orders and payments stay on record as the law requires. Close or hand over any storefront you own before deleting.",
      confirmLabel: "Delete account",
      cancelLabel: "Keep account",
      destructive: true,
    });
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const { endpoint, method } = await deleteUser(session.id);
      await apiFetch(endpoint, { method });
      toast.success("Your account has been deleted");
      logout();
    } catch (error) {
      apiErrorToast(error, "Could not delete account");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="storefront-grain min-h-[70vh]">
      <div className="mx-auto flex max-w-6xl flex-1 flex-col gap-4 px-4 py-10 sm:px-6 md:gap-6 md:py-14">
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight">
              Account
            </h1>
            <p className="mt-2 text-muted-foreground">
              Manage your account settings and create a storefront
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Addresses</CardTitle>
              <CardDescription>
                Manage saved delivery addresses for your orders.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href="/account/addresses">Manage addresses</Link>
              </Button>
            </CardContent>
          </Card>

          {!isCreating ? (
            <Card>
              <CardHeader>
                <CardTitle>Create storefront</CardTitle>
                <CardDescription>
                  Open a storefront. Additional shops reuse the same legal
                  profile. Stores are run under our{" "}
                  <Link href={POLICY_PATHS.merchantTerms} className="underline underline-offset-4">
                    Merchant Terms
                  </Link>
                  ; see{" "}
                  <Link href={POLICY_PATHS.sell} className="underline underline-offset-4">
                    Sell on {BRAND}
                  </Link>{" "}
                  for fees and payouts.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setIsCreating(true)}>
                  Create storefront
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Create storefront</CardTitle>
                <CardDescription>
                  Fill in the details for this storefront. By creating it, you agree to the{" "}
                  <Link href={POLICY_PATHS.merchantTerms} className="underline underline-offset-4">
                    Merchant Terms
                  </Link>
                  .
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CreateStoreForm
                  onCancel={() => setIsCreating(false)}
                  submitLabel="Create storefront"
                />
              </CardContent>
            </Card>
          )}

          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle>Delete account</CardTitle>
              <CardDescription>
                Close your {BRAND} account and sign out everywhere. Order and payment records
                are kept as the law requires; the{" "}
                <Link href={POLICY_PATHS.privacy} className="underline underline-offset-4">
                  Privacy Notice
                </Link>{" "}
                explains what we keep. Store owners must close or hand over their storefront
                first.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting || !session}
                onClick={() => void handleDeleteAccount()}
              >
                {isDeleting ? "Deleting…" : "Delete account"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

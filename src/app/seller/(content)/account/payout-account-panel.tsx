"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Landmark } from "lucide-react";
import { toast } from "sonner";
import { AutocompleteSelect } from "@/components/autocomplete";
import { useConfirm } from "@/components/confirm-dialog-provider";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { HttpMethod } from "@/lib/api";
import { apiFetch, apiErrorToast } from "@/lib/api";
import {
  mayAddPayoutAccount,
  payoutName,
  readCurrentLegalEntity,
  type LegalEntity,
} from "@/lib/api/legal-entity";
import {
  createPayoutAccount,
  deactivatePayoutAccount,
  maskAccountNumber,
  readBanks,
  readCurrentPayoutAccount,
  readPayoutAccounts,
  resolveBankAccount,
  type Bank,
  type BankAccountResolveResult,
  type PayoutAccount,
  type PayoutAccountScope,
  type PayoutAccountStatus,
} from "@/lib/api/payout-account";
import { legalEntityKeys, payoutAccountKeys } from "@/lib/api/query-keys";
import { usePrivilege, useStoreId } from "@/lib/auth/context";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import type { BaseResponse, PaginatedResponse } from "@/lib/model";

// The newest account in a scope with one of these didn't go through, so the
// merchant is told why.
const NEEDS_ATTENTION: ReadonlySet<PayoutAccountStatus> = new Set([
  "PENDING_REVIEW",
  "REJECTED",
  "FAILED",
]);

type Props = {
  /** The store in the session, to say which store an account is for. */
  storeName: string;
};

export function PayoutAccountPanel({ storeName }: Props) {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const storeId = useStoreId();
  const canRead = usePrivilege("READ_STORE");
  const canManage = usePrivilege("UPDATE_STORE");

  const [scope, setScope] = useState<PayoutAccountScope>("SHARED");
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [resolvedName, setResolvedName] = useState<string | null>(null);

  const legalEntityQuery = useApiQuery<BaseResponse<LegalEntity> | null>(
    legalEntityKeys.current,
    readCurrentLegalEntity(),
    { enabled: canRead, retry: false, fetchOptions: { silentStatuses: [404] } },
  );
  const currentQuery = useApiQuery<BaseResponse<PayoutAccount> | null>(
    payoutAccountKeys.current(),
    readCurrentPayoutAccount(),
    { enabled: canRead, retry: false, fetchOptions: { silentStatuses: [404] } },
  );
  const listQuery = useApiQuery<PaginatedResponse<PayoutAccount>>(
    payoutAccountKeys.list(),
    readPayoutAccounts({ size: 100 }),
    { enabled: canRead },
  );
  const banksQuery = useApiQuery<BaseResponse<Bank[]>>(payoutAccountKeys.banks, readBanks(), {
    enabled: canRead,
    staleTime: 60 * 60 * 1000,
  });

  const legalEntity = legalEntityQuery.data?.data ?? null;
  const mayAdd = mayAddPayoutAccount(legalEntity);
  const registryName = payoutName(legalEntity);
  const current = currentQuery.data?.data ?? null;
  const banks = useMemo(() => banksQuery.data?.data ?? [], [banksQuery.data]);
  const accounts = useMemo(() => listQuery.data?.data ?? [], [listQuery.data]);

  // The list holds the shared accounts and this store's own, newest first.
  const sharedActive =
    accounts.find((account) => account.storeId === null && account.status === "ACTIVE") ?? null;
  const ownActive =
    accounts.find((account) => account.storeId === storeId && account.status === "ACTIVE") ??
    null;
  const activeInScope = scope === "STORE" ? ownActive : sharedActive;

  const needsAttention = useMemo(() => {
    const newest = new Map<string, PayoutAccount>();
    for (const account of accounts) {
      const key = account.storeId ?? "shared";
      if (!newest.has(key)) newest.set(key, account);
    }
    return [...newest.values()].filter((account) => NEEDS_ATTENTION.has(account.status));
  }, [accounts]);

  const bankOptions = useMemo(
    () => banks.map((bank) => ({ value: bank.code, label: bank.name, keywords: [bank.code] })),
    [banks],
  );
  const bankNameByCode = useMemo(
    () => new Map(banks.map((bank) => [bank.code, bank.name])),
    [banks],
  );

  const describeBank = (account: PayoutAccount) =>
    `${bankNameByCode.get(account.bankCode) ?? `Bank ${account.bankCode}`} · ${maskAccountNumber(account.accountNumber)}`;
  const scopeLabel = (account: PayoutAccount) =>
    account.storeId ? `${storeName} only` : "Shared by your stores";
  const nameToUse = registryName ? `the name ${registryName}` : "your registered name";

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: payoutAccountKeys.all });
    // Adding or withdrawing an account can change the merchant's verification.
    void queryClient.invalidateQueries({ queryKey: legalEntityKeys.current });
  };

  const resolveMutation = useMutation({
    mutationFn: async () => {
      if (accountNumber.length !== 10) throw new Error("Account number must be 10 digits");
      if (!bankCode) throw new Error("Select a bank");
      const { endpoint, method, body } = resolveBankAccount({ bankCode, accountNumber });
      return apiFetch<BaseResponse<BankAccountResolveResult>>(endpoint, {
        method: method as HttpMethod,
        body,
      });
    },
    onSuccess: (response) => setResolvedName(response.data.accountName),
    onError: (err: Error) => {
      setResolvedName(null);
      apiErrorToast(err, "Couldn't find that account");
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!resolvedName) throw new Error("Check the account first");
      const { endpoint, method, body } = createPayoutAccount({
        bankCode,
        accountNumber,
        accountName: resolvedName,
        scope,
      });
      return apiFetch<BaseResponse<PayoutAccount>>(endpoint, {
        method: method as HttpMethod,
        body,
      });
    },
    onSuccess: (response) => {
      refresh();
      setAccountNumber("");
      setBankCode("");
      setResolvedName(null);
      if (response.data.status === "ACTIVE") {
        toast.success(
          scope === "STORE"
            ? `${storeName} is now paid into this account`
            : "Your stores are now paid into this account",
        );
      } else {
        toast.info(
          `Saved. It isn't in ${nameToUse}, so our team will check it before it's used.`,
        );
      }
    },
    onError: (err: Error) => apiErrorToast(err, "Couldn't save the account"),
  });

  const deactivateMutation = useMutation({
    mutationFn: (account: PayoutAccount) => {
      const { endpoint, method } = deactivatePayoutAccount(account.id);
      return apiFetch<BaseResponse<PayoutAccount>>(endpoint, { method });
    },
    onSuccess: (_response, account) => {
      refresh();
      toast.success(
        account.status === "PENDING_REVIEW"
          ? "Account withdrawn"
          : sharedActive
            ? `${storeName} is now paid into the shared account`
            : `${storeName} no longer has a payout account`,
      );
    },
    onError: (err: Error) => apiErrorToast(err, "Couldn't update the account"),
  });

  const stopUsing = async (account: PayoutAccount) => {
    const ok = await confirm({
      title: `Stop using ${storeName}'s own account?`,
      description: sharedActive
        ? `${storeName} is paid into the shared account (${maskAccountNumber(sharedActive.accountNumber)}) from now on.`
        : `${storeName} has no payout account until you add one, and customers can't pay for its orders meanwhile.`,
      confirmLabel: "Stop using it",
      destructive: true,
    });
    if (ok) deactivateMutation.mutate(account);
  };

  const withdraw = async (account: PayoutAccount) => {
    const ok = await confirm({
      title: "Withdraw this account?",
      description: "Our team stops checking it. Payouts keep going where they go now.",
      confirmLabel: "Withdraw",
      destructive: true,
    });
    if (ok) deactivateMutation.mutate(account);
  };

  const attentionText = (account: PayoutAccount) => {
    switch (account.status) {
      case "PENDING_REVIEW":
        return `The bank has this account as ${account.accountName}${registryName ? `, not ${registryName}` : ""}, so our team is checking it. It isn't used until they approve it.`;
      case "REJECTED":
        return `Our team didn't approve this account. Add one in ${nameToUse}.`;
      default:
        return "We couldn't set this account up for payouts. Try adding it again.";
    }
  };

  if (!canRead) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payout account</CardTitle>
          <CardDescription>You do not have permission to view payout settings.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const loading = currentQuery.isLoading || listQuery.isLoading;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <Landmark className="mt-1 size-5 text-muted-foreground" />
          <div>
            <CardTitle>Payout account</CardTitle>
            <CardDescription>
              The Nigerian bank account your sales are paid into after delivery. Use one
              account for all your stores, or give a store its own.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            {current ? (
              <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
                <p className="text-xs font-medium text-muted-foreground">
                  {storeName} is paid into
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{current.accountName}</p>
                  <Badge variant="outline">{scopeLabel(current)}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{describeBank(current)}</p>
                {canManage && current.storeId ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={deactivateMutation.isPending}
                    onClick={() => void stopUsing(current)}
                  >
                    {sharedActive ? "Use the shared account instead" : "Stop using this account"}
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                {storeName} has no payout account yet. Customers can&apos;t pay for its orders
                until it has one.
              </div>
            )}

            {needsAttention.map((account) => (
              <div key={account.id} className="space-y-2 rounded-lg border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{account.accountName}</p>
                  <StatusBadge status={account.status} />
                  <Badge variant="outline">{scopeLabel(account)}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{describeBank(account)}</p>
                <p className="text-sm">{attentionText(account)}</p>
                {canManage && account.status === "PENDING_REVIEW" && account.storeId ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={deactivateMutation.isPending}
                    onClick={() => void withdraw(account)}
                  >
                    Withdraw
                  </Button>
                ) : null}
              </div>
            ))}
          </>
        )}

        {!canManage ? (
          <p className="text-sm text-muted-foreground">
            You can view the payout account but do not have permission to change it.
          </p>
        ) : legalEntityQuery.isLoading ? null : !mayAdd ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Verify your identity first: save your details under Legal profile. You can add a
            payout account once they&apos;re confirmed.
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              The account must be in {nameToUse}. One in another name waits for our team to
              check it.
            </p>

            <div className="space-y-2">
              <Label>Use it for</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={scope}
                onValueChange={(value) => value && setScope(value as PayoutAccountScope)}
                aria-label="Which stores use this account"
              >
                <ToggleGroupItem value="SHARED" className="px-3">
                  All your stores
                </ToggleGroupItem>
                <ToggleGroupItem value="STORE" className="px-3">
                  Only {storeName}
                </ToggleGroupItem>
              </ToggleGroup>
              <p className="text-xs text-muted-foreground">
                {scope === "SHARED"
                  ? "Every store without its own account is paid into this one."
                  : `Only ${storeName}'s sales are paid into this one. Your other stores keep theirs.`}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="payout-bank">Bank</Label>
                {banksQuery.isLoading ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <AutocompleteSelect
                    id="payout-bank"
                    placeholder="Search banks…"
                    options={bankOptions}
                    value={bankCode || null}
                    onValueChange={(value) => {
                      setBankCode(value ?? "");
                      setResolvedName(null);
                    }}
                    noResultsMessage="No banks found"
                    showClear
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="payout-account-number">Account number</Label>
                <Input
                  id="payout-account-number"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit account number"
                  value={accountNumber}
                  onChange={(event) => {
                    setAccountNumber(event.target.value.replace(/\D/g, "").slice(0, 10));
                    setResolvedName(null);
                  }}
                />
              </div>
            </div>

            {resolvedName ? (
              <div className="rounded-md border bg-muted/20 px-3 py-2 text-sm">
                The bank has this account as <span className="font-medium">{resolvedName}</span>.
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => resolveMutation.mutate()}
                disabled={resolveMutation.isPending || !bankCode || accountNumber.length !== 10}
              >
                {resolveMutation.isPending ? "Checking…" : "Check account"}
              </Button>
              <Button
                type="button"
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending || !resolvedName}
              >
                {saveMutation.isPending
                  ? "Saving…"
                  : activeInScope
                    ? "Replace account"
                    : "Add account"}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

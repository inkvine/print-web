"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import type { HttpMethod } from "@/lib/api";
import { apiFetch, apiErrorToast } from "@/lib/api";
import {
  CAC_NUMBER_PATTERN,
  NIN_PATTERN,
  createLegalEntity,
  findIdentifier,
  normalizeCacNumber,
  readCurrentLegalEntity,
  updateLegalEntity,
  type LegalEntity,
  type LegalEntityPayload,
} from "@/lib/api/legal-entity";
import {
  legalEntityKeys,
  payoutAccountKeys,
  storeReadinessKeys,
} from "@/lib/api/query-keys";
import { useIsOwner, usePrivilege } from "@/lib/auth/context";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import {
  ENTITY_TYPE_LABELS,
  GUIDANCE_TONE_CLASSES,
  IDENTIFIER_STATUS_LABELS,
  identifierLabel,
  legalEntityGuidance,
} from "@/lib/kyc-display";
import type { BaseResponse } from "@/lib/model";
import { OPERATOR } from "@/lib/business";
import { sectionUrl } from "@/lib/sections";
import { POLICY_PATHS } from "@/content/policies";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    entityType: z.enum(["INDIVIDUAL", "BUSINESS"]),
    legalName: z.string().trim().min(1, "Enter a name").max(64, "Keep it to 64 characters"),
    // Blank keeps the NIN already saved; the API never sends it back.
    nin: z.string().trim(),
    cacNumber: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.nin && !NIN_PATTERN.test(values.nin)) {
      ctx.addIssue({ code: "custom", path: ["nin"], message: "A NIN is 11 digits" });
    }
    if (
      values.entityType === "BUSINESS" &&
      !CAC_NUMBER_PATTERN.test(normalizeCacNumber(values.cacNumber))
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["cacNumber"],
        message: "Start with RC, BN, IT, LP or LLP, then the digits",
      });
    }
  });

type FormValues = z.infer<typeof schema>;

function toPayload(values: FormValues): LegalEntityPayload {
  return {
    entityType: values.entityType,
    legalName: values.legalName,
    ...(values.nin ? { nin: values.nin } : {}),
    // Sent each time: the API skips numbers the registry has already answered for.
    ...(values.entityType === "BUSINESS"
      ? { cacNumber: normalizeCacNumber(values.cacNumber) }
      : {}),
  };
}

export function LegalEntityForm() {
  const queryClient = useQueryClient();
  const canRead = usePrivilege("READ_STORE");
  const isOwner = useIsOwner();

  const { data, isLoading } = useApiQuery<BaseResponse<LegalEntity> | null>(
    legalEntityKeys.current,
    readCurrentLegalEntity(),
    {
      enabled: canRead,
      retry: false,
      fetchOptions: { silentStatuses: [404] },
    },
  );

  const legalEntity = data?.data ?? null;
  const savedNin = findIdentifier(legalEntity, "NIN");
  const guidance = legalEntityGuidance(legalEntity);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      entityType: "INDIVIDUAL",
      legalName: "",
      nin: "",
      cacNumber: "",
    },
  });

  useEffect(() => {
    if (!legalEntity) return;
    reset({
      entityType: legalEntity.entityType ?? "INDIVIDUAL",
      legalName: legalEntity.legalName ?? "",
      nin: "",
      cacNumber: findIdentifier(legalEntity, "CAC")?.cacNumber ?? "",
    });
  }, [legalEntity, reset]);

  const entityType = watch("entityType");

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = toPayload(values);
      const request = legalEntity
        ? updateLegalEntity(legalEntity.id, payload)
        : createLegalEntity(payload);
      return apiFetch<BaseResponse<LegalEntity>>(request.endpoint, {
        method: request.method as HttpMethod,
        body: request.body,
      });
    },
    onSuccess: (response) => {
      // A new number can change which payout accounts match, so both are read again.
      void queryClient.invalidateQueries({ queryKey: legalEntityKeys.current });
      void queryClient.invalidateQueries({ queryKey: payoutAccountKeys.all });
      void queryClient.invalidateQueries({ queryKey: storeReadinessKeys.current });
      setValue("nin", "");
      if (response?.data?.status === "REJECTED") {
        toast.error("The registry has no record of that number");
      } else {
        toast.success("Details saved");
      }
    },
    onError: (err: Error) => {
      apiErrorToast(err, "Couldn't save your details");
    },
  });

  const onSubmit = handleSubmit((values) => {
    if (!values.nin && !savedNin) {
      setError("nin", { message: "Enter your NIN" });
      return;
    }
    saveMutation.mutate(values);
  });

  if (!canRead) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Legal profile</CardTitle>
          <CardDescription>You do not have permission to view this legal profile.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1 size-5 text-muted-foreground" />
          <div>
            <CardTitle>Legal profile</CardTitle>
            <CardDescription>
              Who you are, checked with the national registries. One profile covers all
              your stores.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            <div className="space-y-2">
              {legalEntity ? <StatusBadge status={legalEntity.status} /> : null}
              <p className={cn("text-sm", GUIDANCE_TONE_CLASSES[guidance.tone])}>
                {guidance.text}
              </p>
              {legalEntity?.status !== "VERIFIED" ? (
                <p className="text-sm text-muted-foreground">
                  Customers can pay for orders from your stores once you&apos;re verified.
                </p>
              ) : null}
            </div>

            {legalEntity?.identifiers.length ? (
              <IdentifierList entity={legalEntity} />
            ) : null}

            {isOwner ? (
              <form className="max-w-xl space-y-4" onSubmit={onSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="entity-type">You sell as</Label>
                  <Select
                    value={entityType}
                    onValueChange={(value) =>
                      setValue("entityType", value as FormValues["entityType"], {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger id="entity-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INDIVIDUAL">An individual</SelectItem>
                      <SelectItem value="BUSINESS">A registered business</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="legal-name">
                    {entityType === "BUSINESS" ? "Business name" : "Your name"}
                  </Label>
                  <Input id="legal-name" maxLength={64} {...register("legalName")} />
                  {errors.legalName ? (
                    <p className="text-sm text-destructive">{errors.legalName.message}</p>
                  ) : null}
                </div>

                {entityType === "BUSINESS" ? (
                  <div className="space-y-2">
                    <Label htmlFor="cac-number">CAC number</Label>
                    <Input
                      id="cac-number"
                      autoCapitalize="characters"
                      {...register("cacNumber")}
                      placeholder="RC123456"
                    />
                    {errors.cacNumber ? (
                      <p className="text-sm text-destructive">{errors.cacNumber.message}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Starts with RC, BN, IT, LP or LLP, as on your CAC certificate.
                      </p>
                    )}
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="nin">
                    {entityType === "BUSINESS" ? "NIN of the person running the business" : "NIN"}
                  </Label>
                  <Input
                    id="nin"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={11}
                    {...register("nin")}
                    placeholder={
                      savedNin?.last4
                        ? `Leave blank to keep the NIN ending ${savedNin.last4}`
                        : "11-digit NIN"
                    }
                  />
                  {errors.nin ? (
                    <p className="text-sm text-destructive">{errors.nin.message}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      We check it with the national identity registry and keep only the last 4 digits.
                    </p>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  By saving, you agree to the{" "}
                  <a
                    href={sectionUrl("customer", POLICY_PATHS.merchantTerms)}
                    className="underline underline-offset-4"
                  >
                    Merchant Terms
                  </a>
                  , including appointing {OPERATOR} to collect your customers&apos; payments and
                  pay you after delivery.
                </p>

                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Checking…" : "Save and verify"}
                </Button>
              </form>
            ) : (
              <div className="space-y-2 text-sm">
                <dl className="grid gap-2">
                  <div>
                    <dt className="font-medium">Sells as</dt>
                    <dd>
                      {legalEntity?.entityType
                        ? ENTITY_TYPE_LABELS[legalEntity.entityType]
                        : "Not provided"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium">Name</dt>
                    <dd>{legalEntity?.legalName ?? "Not provided"}</dd>
                  </div>
                </dl>
                <p className="text-muted-foreground">
                  Only the store owner can change these details.
                </p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** Each number with the registry's answer and the name it gave. */
function IdentifierList({ entity }: { entity: LegalEntity }) {
  return (
    <ul className="divide-y rounded-md border text-sm">
      {entity.identifiers.map((item) => (
        <li key={item.kind} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
          <span className="font-medium">{identifierLabel(item)}</span>
          <StatusBadge status={item.status} label={IDENTIFIER_STATUS_LABELS[item.status]} />
          {item.registryName ? (
            <span className="text-muted-foreground">Registered to {item.registryName}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

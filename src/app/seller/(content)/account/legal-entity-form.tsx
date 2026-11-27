"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { HttpMethod } from "@/lib/api";
import { apiFetch, apiErrorToast } from "@/lib/api";
import {
  createLegalEntity,
  readCurrentLegalEntity,
  updateLegalEntity,
  type LegalEntity,
} from "@/lib/api/legal-entity";
import { useIsOwner, usePrivilege } from "@/lib/auth/context";
import { useApiQuery } from "@/lib/hooks/useApiQuery";
import { getStatusDisplay } from "@/lib/status-display";
import type { BaseResponse } from "@/lib/model";

const schema = z
  .object({
    entityType: z.enum(["INDIVIDUAL", "COMPANY"]),
    legalName: z.string().min(1, "Legal name is required").max(128),
    bvn: z.string().optional(),
    cacNumber: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.entityType === "INDIVIDUAL" && !/^\d{11}$/.test(values.bvn ?? "")) {
      ctx.addIssue({
        code: "custom",
        path: ["bvn"],
        message: "BVN must be 11 digits",
      });
    }
    if (
      values.entityType === "COMPANY" &&
      (values.cacNumber ?? "").replace(/\s+/g, "").length < 5
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["cacNumber"],
        message: "CAC number is required",
      });
    }
  });

type FormValues = z.infer<typeof schema>;

export function LegalEntityForm() {
  const queryClient = useQueryClient();
  const canRead = usePrivilege("READ_SELLER");
  const isOwner = useIsOwner();
  const currentKey = readCurrentLegalEntity();

  const { data, isLoading } = useApiQuery<BaseResponse<LegalEntity> | null>(
    [currentKey],
    currentKey,
    {
      enabled: canRead,
      retry: false,
      fetchOptions: { silentStatuses: [404] },
    },
  );

  const legalEntity = data?.data ?? null;
  const statusDisplay = legalEntity ? getStatusDisplay(legalEntity.status) : null;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      entityType: "INDIVIDUAL",
      legalName: "",
      bvn: "",
      cacNumber: "",
    },
  });

  useEffect(() => {
    if (!legalEntity) return;
    reset({
      entityType: legalEntity.cacNumber ? "COMPANY" : "INDIVIDUAL",
      legalName: legalEntity.legalName ?? "",
      bvn: legalEntity.bvn ?? "",
      cacNumber: legalEntity.cacNumber ?? "",
    });
  }, [legalEntity, reset]);

  const entityType = watch("entityType");

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        legalName: values.legalName,
        ...(values.entityType === "INDIVIDUAL"
          ? { bvn: values.bvn }
          : { cacNumber: values.cacNumber }),
      };
      const request = legalEntity
        ? updateLegalEntity(legalEntity.id, payload)
        : createLegalEntity(payload);
      return apiFetch(request.endpoint, {
        method: request.method as HttpMethod,
        body: request.body,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [currentKey] });
      toast.success("Legal profile saved");
    },
    onError: (err: Error) => {
      apiErrorToast(err, "Failed to save legal profile");
    },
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
              Identity used for payouts. One profile per account, shared across your storefronts.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            {legalEntity ? (
              <Badge variant={statusDisplay?.variant ?? "outline"}>
                {statusDisplay?.label ?? legalEntity.status}
              </Badge>
            ) : null}

            {isOwner ? (
              <form
                className="max-w-xl space-y-4"
                onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
              >
                <div className="space-y-2">
                  <Label htmlFor="entity-type">Entity type</Label>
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
                      <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                      <SelectItem value="COMPANY">Registered company</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="legal-name">Legal name</Label>
                  <Input
                    id="legal-name"
                    {...register("legalName")}
                    placeholder={
                      entityType === "COMPANY" ? "Name on CAC documents" : "Name as on BVN"
                    }
                  />
                  {errors.legalName ? (
                    <p className="text-sm text-destructive">{errors.legalName.message}</p>
                  ) : null}
                </div>

                {entityType === "INDIVIDUAL" ? (
                  <div className="space-y-2">
                    <Label htmlFor="bvn">BVN</Label>
                    <Input
                      id="bvn"
                      inputMode="numeric"
                      maxLength={11}
                      {...register("bvn")}
                      placeholder="11-digit BVN"
                    />
                    {errors.bvn ? (
                      <p className="text-sm text-destructive">{errors.bvn.message}</p>
                    ) : null}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="cac-number">CAC number</Label>
                    <Input
                      id="cac-number"
                      {...register("cacNumber")}
                      placeholder="RC123456"
                    />
                    {errors.cacNumber ? (
                      <p className="text-sm text-destructive">{errors.cacNumber.message}</p>
                    ) : null}
                  </div>
                )}

                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving…" : "Save legal profile"}
                </Button>
              </form>
            ) : (
              <dl className="grid gap-2 text-sm">
                <div>
                  <dt className="font-medium">Type</dt>
                  <dd>
                    {legalEntity?.cacNumber
                      ? "Registered company"
                      : legalEntity?.bvn
                        ? "Individual"
                        : "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium">Legal name</dt>
                  <dd>{legalEntity?.legalName ?? "Not provided"}</dd>
                </div>
              </dl>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

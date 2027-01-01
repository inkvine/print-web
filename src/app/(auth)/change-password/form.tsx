"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useState } from "react";
import { useAuth } from "@/lib/auth/context";
import { formatApiDetail } from "@/lib/api/format-error";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";

interface ChangePasswordFormProps {
  redirectTo?: string;
  isFirstLogin?: boolean;
}

export function ChangePasswordForm({
  redirectTo = "/account",
  isFirstLogin = false,
}: ChangePasswordFormProps) {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const { handleSubmit, register, formState: { errors } } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = async (data: Record<string, string>) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(formatApiDetail(body.detail, "Couldn't change the password. Try again."));
        return;
      }

      await refreshSession();

      toast.success(isFirstLogin ? "Password set" : "Password changed");
      router.push(redirectTo);
    } catch {
      toast.error("Couldn't change the password. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleChange)}>
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="currentPassword">
            {isFirstLogin ? "The password you were given" : "Current password"}
          </Label>
          <Input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            {...register("currentPassword", {
              required: isFirstLogin
                ? "Enter the password you were given"
                : "Enter your current password",
            })}
          />
          {errors.currentPassword && (
            <p className="text-sm text-destructive">{errors.currentPassword.message as string}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="newPassword">New password</Label>
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            aria-describedby="new-password-hint"
            {...register("newPassword", {
              required: "Choose a new password",
              minLength: {
                value: PASSWORD_MIN_LENGTH,
                message: `Use at least ${PASSWORD_MIN_LENGTH} characters`,
              },
            })}
          />
          {errors.newPassword ? (
            <p id="new-password-hint" className="text-sm text-destructive">
              {errors.newPassword.message as string}
            </p>
          ) : (
            <p id="new-password-hint" className="text-[13px] text-muted-foreground">
              At least {PASSWORD_MIN_LENGTH} characters.
            </p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : isFirstLogin ? "Save and continue" : "Change password"}
        </Button>
      </div>
    </form>
  );
}

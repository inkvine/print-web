"use client"

import { Button } from "@/components/ui/button";
import { LOGIN_PATH } from "@/lib/sections";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completePasswordReset } from "@/lib/api/password";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ResetPasswordFormProps {
  token: string;
}

type ResetPasswordFormValues = {
  password: string;
  confirmPassword: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const { handleSubmit, register, watch, formState: { errors } } = useForm<ResetPasswordFormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const password = watch("password");

  const handleReset = async (data: ResetPasswordFormValues) => {
    if (data.password !== data.confirmPassword) {
      toast.error("The two passwords don't match");
      return;
    }

    setIsSubmitting(true);
    try {
      const request = completePasswordReset({
        token: token,
        newPassword: data.password,
      });
      await apiFetch(request.endpoint, {
        method: request.method,
        body: request.body,
      });

      toast.success("New password saved");
      router.push(`${LOGIN_PATH}?reason=password_reset`);
    } catch {
      // Error toast is handled by apiFetch
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleReset)}>
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-describedby="password-hint"
            {...register("password", {
              required: "Choose a new password",
              minLength: {
                value: PASSWORD_MIN_LENGTH,
                message: `Use at least ${PASSWORD_MIN_LENGTH} characters`,
              },
            })}
          />
          {errors.password ? (
            <p id="password-hint" className="text-sm text-destructive">
              {errors.password.message as string}
            </p>
          ) : (
            <p id="password-hint" className="text-[13px] text-muted-foreground">
              At least {PASSWORD_MIN_LENGTH} characters.
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirmPassword">Type it again</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword", {
              required: "Type the new password again",
              validate: (value) => value === password || "The two don't match",
            })}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-destructive">{errors.confirmPassword.message as string}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save the new password"}
        </Button>
      </div>
    </form>
  );
}

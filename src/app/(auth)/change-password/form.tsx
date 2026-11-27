"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useState } from "react";
import { useAuth } from "@/lib/auth/context";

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
        toast.error(body.detail ?? "Password change failed");
        return;
      }

      await refreshSession();

      toast.success(
        isFirstLogin
          ? "Password set successfully!"
          : "Password changed successfully!"
      );
      router.push(redirectTo);
    } catch (error) {
      console.error("Password change error:", error);
      toast.error("Password change failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleChange)}>
      <div className="grid gap-6">
        <div className="grid gap-3">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input
            id="currentPassword"
            type="password"
            placeholder="Current password"
            {...register("currentPassword", { required: "Current password is required" })}
          />
          {errors.currentPassword && (
            <p className="text-sm text-red-500">{errors.currentPassword.message as string}</p>
          )}
        </div>
        <div className="grid gap-3">
          <Label htmlFor="newPassword">New Password</Label>
          <Input
            id="newPassword"
            type="password"
            placeholder="New password"
            {...register("newPassword", { 
              required: "New password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters"
              }
            })}
          />
          {errors.newPassword && (
            <p className="text-sm text-red-500">{errors.newPassword.message as string}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting
            ? isFirstLogin
              ? "Setting Password..."
              : "Changing Password..."
            : isFirstLogin
              ? "Set Password"
              : "Change Password"}
        </Button>
      </div>
    </form>
  );
}

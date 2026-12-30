"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordResetRequestResponse, requestPasswordReset } from "@/lib/api/password";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { useState } from "react";
import { currentSection } from "@/lib/sections";

type ForgotPasswordFormValues = {
  email: string;
};

/** Asks for a link to choose a new password. With `onSent`, the page says what happens next;
 *  without, a toast does. */
export function ForgotPasswordForm({ onSent }: { onSent?: (email: string) => void } = {}) {
  const { handleSubmit, register, formState: { errors } } = useForm<ForgotPasswordFormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestReset = async (data: ForgotPasswordFormValues) => {
    setIsSubmitting(true);
    try {
      const request = requestPasswordReset({ email: data.email, section: currentSection() });
      const res = await apiFetch<PasswordResetRequestResponse>(request.endpoint, {
        method: request.method,
        body: request.body,
      });

      if (onSent) onSent(data.email);
      else {
        toast.success(
          res.message || "If an account with that email exists, a password reset link has been sent.",
        );
      }
    } catch {
      // Error toast is handled by apiFetch
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleRequestReset)}>
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email", { 
              required: "Enter your email",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "That doesn't look like an email address"
              }
            })}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message as string}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send the link"}
        </Button>
      </div>
    </form>
  );
}

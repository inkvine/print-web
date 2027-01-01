"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acceptPlatformInvite } from "@/app/admin/lib/api/platform";
import { apiFetch } from "@/lib/api";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";
import { StaffPass } from "@/app/(auth)/staff-pass";

type AcceptInviteValues = {
  firstName: string;
  lastName: string;
  middleName: string;
  password: string;
  confirmPassword: string;
};

function FieldError({ id, message }: { id?: string; message?: string }) {
  return message ? (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

/** Setting up a staff account from an invitation. The email is fixed on the pass, and the
 *  name is typed onto it as they enter it. */
export function AcceptInviteForm({ token, email }: { token: string; email: string | null }) {
  const router = useRouter();
  const {
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm<AcceptInviteValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const password = watch("password");
  const name = [watch("firstName"), watch("lastName")]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  const lines: [string, string][] = [["NAME", name.toUpperCase()]];
  if (email) lines.push(["EMAIL", email]);

  const accept = async (data: AcceptInviteValues) => {
    if (data.password !== data.confirmPassword) {
      toast.error("The two passwords don't match");
      return;
    }
    setIsSubmitting(true);
    try {
      const request = acceptPlatformInvite({
        token,
        password: data.password,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        middleName: data.middleName.trim() || undefined,
      });
      await apiFetch(request.endpoint, { method: request.method, body: request.body });
      router.push("/login?reason=invite_accepted");
    } catch {
      // Error toast is handled by apiFetch
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <StaffPass
      title="Accept the invitation"
      lines={lines}
      footer={
        <p>
          Not joining?{" "}
          <Link href={`/invite/reject?token=${encodeURIComponent(token)}`}>
            Decline the invitation
          </Link>
        </p>
      }
    >
      <p className="-mt-1 leading-normal">Set up your staff account.</p>
      <form onSubmit={handleSubmit(accept)} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
          <div className="grid content-start gap-2">
            <Label htmlFor="firstName">First name</Label>
            <Input
              id="firstName"
              autoComplete="given-name"
              {...register("firstName", {
                required: "Enter your first name",
                validate: (value) => value.trim() !== "" || "Enter your first name",
              })}
            />
            <FieldError message={errors.firstName?.message} />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="lastName">Last name</Label>
            <Input
              id="lastName"
              autoComplete="family-name"
              {...register("lastName", {
                required: "Enter your last name",
                validate: (value) => value.trim() !== "" || "Enter your last name",
              })}
            />
            <FieldError message={errors.lastName?.message} />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="middleName">Middle name (optional)</Label>
          <Input id="middleName" autoComplete="additional-name" {...register("middleName")} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-describedby="password-hint"
            {...register("password", {
              required: "Choose a password",
              minLength: {
                value: PASSWORD_MIN_LENGTH,
                message: `Use at least ${PASSWORD_MIN_LENGTH} characters`,
              },
            })}
          />
          {errors.password ? (
            <FieldError id="password-hint" message={errors.password.message} />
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
              required: "Type the password again",
              validate: (value) => value === password || "The two passwords don't match",
            })}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating your account…" : "Create my account"}
        </Button>
      </form>
    </StaffPass>
  );
}

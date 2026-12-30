"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatApiDetail } from "@/lib/api/format-error";
import { useAuth } from "@/lib/auth/context";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";
import { ReaderCard } from "../reader-card";

type RegisterValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

/** "Dec 2026": the month a new reader joins, for the stamp on their card. */
function joinedMonth(): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date());
}

/**
 * A new account, on a reader's card that fills in with the name as it's typed. Afterwards the
 * customer goes back to where they came from (checkout, say), or home.
 */
export function RegisterForm({
  returnTo,
  footer,
}: {
  /** A path on this site, already checked. */
  returnTo: string | null;
  footer: ReactNode;
}) {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const {
    handleSubmit,
    register,
    reset,
    watch,
    formState: { errors },
  } = useForm<RegisterValues>();
  const [isPending, setIsPending] = useState(false);
  const reader = [watch("firstName"), watch("lastName")]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  const handleSignup = async (data: RegisterValues) => {
    setIsPending(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email: data.email.trim(),
          password: data.password,
        }),
        credentials: "include",
      });
      const response = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          formatApiDetail(
            response.detail,
            "Couldn't create the account. Try again.",
          ),
        );
        return;
      }

      reset();
      await refreshSession();
      toast.success("Account created. You're signed in.");
      router.push(returnTo ?? "/");
    } catch {
      toast.error("Couldn't create the account. Try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <ReaderCard
      title="Create an account"
      reader={reader}
      stamp={`Since ${joinedMonth()}`}
      pocket
      tilt={1.1}
      footer={footer}
    >
      <form onSubmit={handleSubmit(handleSignup)} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
          <div className="grid gap-2">
            <Label htmlFor="firstName">First name</Label>
            <Input
              id="firstName"
              autoComplete="given-name"
              placeholder="Nkem"
              {...register("firstName", { required: "Enter your first name" })}
            />
            {errors.firstName ? (
              <p className="text-sm text-destructive">
                {errors.firstName.message}
              </p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="lastName">Last name</Label>
            <Input
              id="lastName"
              autoComplete="family-name"
              placeholder="Owoh"
              {...register("lastName", { required: "Enter your last name" })}
            />
            {errors.lastName ? (
              <p className="text-sm text-destructive">
                {errors.lastName.message}
              </p>
            ) : null}
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email", { required: "Enter your email" })}
          />
          {errors.email ? (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          ) : null}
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
            <p id="password-hint" className="text-sm text-destructive">
              {errors.password.message}
            </p>
          ) : (
            <p id="password-hint" className="text-[13px] text-muted-foreground">
              At least {PASSWORD_MIN_LENGTH} characters.
            </p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Creating your account…" : "Create account"}
        </Button>
      </form>
    </ReaderCard>
  );
}

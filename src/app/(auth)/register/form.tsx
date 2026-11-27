"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldValues, useForm } from "react-hook-form";
import { useAuth } from "@/lib/auth/context";
import { toast } from "sonner";
import { useState } from "react";

export function RegisterForm() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const { handleSubmit, register, reset } = useForm();
  const [isPending, setIsPending] = useState(false);

  const handleSignup = async (data: FieldValues) => {
    setIsPending(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
        }),
        credentials: "include",
      });
      const response = await res.json();

      if (!res.ok) {
        toast.error(response.detail ?? "Registration failed");
        return;
      }

      reset();
      await refreshSession();
      toast.success("Account created. You're signed in.");
      router.push("/");
    } catch (error) {
      toast.error("Registration failed");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleSignup)}>
      <div className="grid gap-6">
        <div className="grid gap-6">
          <div className="grid gap-3">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              type="text"
              placeholder="Nkem"
              {...register("firstName", { required: true })}
            />
          </div>
          <div className="grid gap-3">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              type="text"
              placeholder="Owoh"
              {...register("lastName", { required: true })}
            />
          </div>
          <div className="grid gap-3">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              {...register("email", { required: true })}
            />
          </div>
          <div className="grid gap-3">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              {...register("password", { required: true })}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            Register
          </Button>
        </div>
      </div>
    </form>
  );
}

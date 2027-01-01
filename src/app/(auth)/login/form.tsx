"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldValues, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth/context";
import { apiErrorToast, apiFetch } from "@/lib/api";
import type { Session } from "@/lib/auth/token";
import { safeRedirect } from "@/lib/auth/safe-redirect";
import { HOME_PATH, type Section } from "@/lib/sections";

type StoreOption = { id: string; name: string; logo?: string | null };

function destination(section: Section, session: Session | null, returnTo: string | null) {
  if (section === "admin" && session?.passwordChangeRequired) return "/change-password";
  return returnTo ?? HOME_PATH[section];
}

/**
 * Sign-in for one section. Each section signs in on its own and gets its own
 * session; signing in here never touches the others.
 */
export function LoginForm({
  section,
  reason = null,
  redirect = null,
  inviteToken = null,
  forgotPasswordHref,
  onChoosingStore,
}: {
  section: Section;
  reason?: string | null;
  redirect?: string | null;
  /** Seller sign-in from an invite link: joins that store, then opens it. */
  inviteToken?: string | null;
  forgotPasswordHref: string;
  /** Seller sign-in: whether they're picking one of several stores, so the page can say so
   *  in its title. */
  onChoosingStore?: (choosing: boolean) => void;
}) {
  const returnTo = safeRedirect(redirect);
  const sessionExpired = reason === "session_expired";
  const { session, isLoading, refreshSession } = useAuth();
  const { handleSubmit, register, formState } = useForm();
  const [stores, setStores] = useState<StoreOption[] | null>(null);
  const [opening, setOpening] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading || !session || sessionExpired || inviteToken) return;
    window.location.assign(destination(section, session, returnTo));
  }, [session, isLoading, sessionExpired, inviteToken, section, returnTo]);

  const handleLogin = async (data: FieldValues) => {
    let result: { stores?: StoreOption[] } | null;
    try {
      // Next /api/auth/* handlers mint the HttpOnly cookie. Calling the API
      // through the proxy would drop Set-Cookie.
      result = await apiFetch<{ stores?: StoreOption[] }>("/api/auth/login", {
        method: "POST",
        body: {
          email: data.email,
          password: data.password,
          ...(inviteToken ? { inviteToken } : {}),
        },
      });
    } catch {
      // Error toast is handled by apiFetch
      return;
    }

    if (result?.stores?.length) {
      setStores(result.stores);
      onChoosingStore?.(true);
      return;
    }

    const nextSession = await refreshSession();
    toast.success("Signed in");
    window.location.assign(destination(section, nextSession, returnTo));
  };

  const openStore = async (store: StoreOption) => {
    setOpening(store.id);
    try {
      await apiFetch("/api/auth/select-store", { method: "POST", body: { storeId: store.id } });
      window.location.assign(returnTo ?? HOME_PATH.seller);
    } catch (error) {
      apiErrorToast(error, "Couldn't open the store");
      setOpening(null);
      setStores(null);
      onChoosingStore?.(false);
    }
  };

  if (stores) {
    return (
      <div className="grid gap-3">
        <p className="-mt-1.5 leading-normal">
          You work in more than one. Pick the one to open; you can switch later
          under Accounts.
        </p>
        {stores.map((store) => (
          <Button
            key={store.id}
            variant="outline"
            className="worn-btn min-h-[52px] w-full justify-between border-[1.5px] border-current bg-transparent px-4 text-[15px] font-bold shadow-none"
            disabled={opening !== null}
            onClick={() => void openStore(store)}
          >
            <span className="truncate">
              {opening === store.id ? `Opening ${store.name}…` : store.name}
            </span>
            <span aria-hidden className="text-xl leading-none">
              &rsaquo;
            </span>
          </Button>
        ))}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(handleLogin)}>
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            {...register("email")}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>
        <div className="grid gap-2">
          <div className="flex items-baseline">
            <Label htmlFor="password">Password</Label>
            <a
              href={forgotPasswordHref}
              className="ml-auto text-[13px] font-bold underline decoration-[1.5px] underline-offset-4"
            >
              Forgot your password?
            </a>
          </div>
          <Input
            {...register("password")}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </div>
    </form>
  );
}

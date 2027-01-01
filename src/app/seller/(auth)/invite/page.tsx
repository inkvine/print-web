"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, apiErrorToast } from "@/lib/api";
import {
  acceptInvite,
  declineInvite,
  lookupInvite,
  registerFromInvite,
  type StoreInviteLookup,
} from "@/lib/api/store-team";
import { useAuth } from "@/lib/auth/context";
import { endSectionSession } from "@/lib/auth/logout";
import { readUserProfileCookie } from "@/lib/auth/profile-cookie";
import { switchStore } from "@/lib/auth/seller-session";
import { HOME_PATH } from "@/lib/sections";
import type { BaseResponse } from "@/lib/model";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";
import { BRAND } from "@/lib/business";
import { VineSheet } from "@/app/(auth)/vine-sheet";

/** A button that isn't a form's submit, dressed as the submit buttons are. */
const TAG_BUTTON = "worn-btn min-h-12 w-full text-base font-bold";
const TAG_LINE_BUTTON = `${TAG_BUTTON} border-[1.5px] border-current bg-transparent shadow-none`;

/** The invitation, addressed above the title like a parcel: to whom, from whom, as what. */
function addressed(invite: StoreInviteLookup): [string, string][] {
  return [
    ["TO", invite.email],
    ["FROM", `${invite.invitedByName}, ${invite.storeName}`],
    ["AS", invite.roleName],
  ];
}

/**
 * Where an emailed store invitation lands, in the seller section. People already
 * signed in to a store accept with the account the invite was sent to; people
 * with an account sign in to the seller section with the invite, which joins
 * them; people without one create it here and join at once.
 */
function InviteContent() {
  const token = useSearchParams().get("token") ?? "";
  const { session, isLoading } = useAuth();
  const [declined, setDeclined] = useState(false);

  const lookup = useQuery({
    queryKey: ["store-invite", token],
    enabled: Boolean(token),
    retry: false,
    queryFn: async () => {
      const request = lookupInvite(token);
      const result = await apiFetch<BaseResponse<StoreInviteLookup> | null>(request.endpoint, {
        method: request.method,
        body: request.body,
        silentStatuses: [404, 422],
      });
      return result?.data ?? null;
    },
  });

  if (!token || (lookup.isFetched && !lookup.data)) {
    return (
      <VineSheet title={"This invitation can't be used"}>
        <p className="leading-normal">
          The link is wrong, has expired, or was already used. Ask the store to send you a new
          one.
        </p>
      </VineSheet>
    );
  }
  if (declined) {
    return (
      <VineSheet title="Invitation declined">
        <p className="leading-normal">You won&apos;t be added to the store.</p>
      </VineSheet>
    );
  }
  if (lookup.isLoading || isLoading || !lookup.data) {
    return (
      <VineSheet title="Checking your invitation…">
        <p className="text-muted-foreground">This takes a moment.</p>
      </VineSheet>
    );
  }

  const invite = lookup.data;
  const decline = (
    <p className="text-sm">
      Not expecting this? <Decline token={token} onDeclined={() => setDeclined(true)} />
    </p>
  );

  if (session) return <SignedIn invite={invite} token={token} footer={decline} />;

  return (
    <VineSheet
      title={`Join ${invite.storeName}`}
      lines={addressed(invite)}
      footer={decline}
    >
      {invite.hasAccount ? (
        <>
          <p className="-mt-1.5 leading-normal">
            You already have an {BRAND} account. Sign in with it to join.
          </p>
          <Button asChild className={TAG_BUTTON}>
            <Link href={`/login?invite=${encodeURIComponent(token)}`}>Sign in to join</Link>
          </Button>
        </>
      ) : (
        <Register invite={invite} token={token} />
      )}
    </VineSheet>
  );
}

function SignedIn({
  invite,
  token,
  footer,
}: {
  invite: StoreInviteLookup;
  token: string;
  footer: ReactNode;
}) {
  const signedInAs = readUserProfileCookie()?.email;
  const wrongAccount =
    signedInAs !== undefined && signedInAs.toLowerCase() !== invite.email.toLowerCase();

  const accept = useMutation({
    mutationFn: async () => {
      const request = acceptInvite(token);
      return apiFetch(request.endpoint, { method: request.method, body: request.body });
    },
    // Joined: move this seller session into the new store.
    onSuccess: async () => {
      toast.success(`Welcome to ${invite.storeName}`);
      await switchStore(invite.storeId);
    },
    onError: (error) => apiErrorToast(error, "Could not accept the invitation"),
  });

  const signOut = async () => {
    await endSectionSession();
    window.location.reload();
  };

  if (wrongAccount) {
    return (
      <VineSheet title={`Join ${invite.storeName}`} lines={addressed(invite)}>
        <p className="notice px-3 py-2.5 text-sm leading-snug">
          You&apos;re signed in as <strong className="break-all">{signedInAs}</strong>. This
          invitation is for <strong className="break-all">{invite.email}</strong>.
        </p>
        <p className="leading-normal">
          Sign out, then sign in as {invite.email}, or create that account, to join.
        </p>
        <Button variant="outline" className={TAG_LINE_BUTTON} onClick={signOut}>
          Sign out
        </Button>
      </VineSheet>
    );
  }
  return (
    <VineSheet
      title={`Join ${invite.storeName}`}
      lines={addressed(invite)}
      footer={footer}
    >
      <Button className={TAG_BUTTON} disabled={accept.isPending} onClick={() => accept.mutate()}>
        {accept.isPending ? "Joining…" : `Join ${invite.storeName}`}
      </Button>
    </VineSheet>
  );
}

function Register({ invite, token }: { invite: StoreInviteLookup; token: string }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");

  const register = useMutation({
    mutationFn: async () => {
      const request = registerFromInvite({
        token,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        password,
      });
      await apiFetch(request.endpoint, { method: request.method, body: request.body });
      // The account exists and is on the team; sign in to that store.
      await apiFetch("/api/auth/login", {
        method: "POST",
        body: { email: invite.email, password, storeId: invite.storeId },
      });
    },
    onSuccess: () => {
      toast.success(`Welcome to ${invite.storeName}`);
      window.location.assign(HOME_PATH.seller);
    },
    onError: (error) => apiErrorToast(error, "Could not create your account"),
  });

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        register.mutate();
      }}
    >
      <p className="-mt-1.5 leading-normal">
        Create your {BRAND} account to join. You&apos;ll sign in to the store with it.
      </p>
      {/* One name to a line: the vine runs under each field in turn. */}
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="firstName">First name</Label>
          <Input
            id="firstName"
            required
            autoComplete="given-name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lastName">Last name</Label>
          <Input
            id="lastName"
            required
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          autoComplete="new-password"
          aria-describedby="password-hint"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <p id="password-hint" className="text-[13px] text-muted-foreground">
          At least {PASSWORD_MIN_LENGTH} characters.
        </p>
      </div>
      <Button type="submit" className="w-full" disabled={register.isPending}>
        {register.isPending ? "Creating your account…" : "Create account and join"}
      </Button>
    </form>
  );
}

function Decline({ token, onDeclined }: { token: string; onDeclined: () => void }) {
  const decline = useMutation({
    mutationFn: async () => {
      const request = declineInvite(token);
      return apiFetch(request.endpoint, { method: request.method, body: request.body });
    },
    onSuccess: onDeclined,
    onError: (error) => apiErrorToast(error, "Could not decline the invitation"),
  });
  return (
    <button
      type="button"
      className="font-bold underline decoration-[1.5px] underline-offset-4"
      disabled={decline.isPending}
      onClick={() => decline.mutate()}
    >
      {decline.isPending ? "Declining…" : "Decline the invitation"}
    </button>
  );
}

export default function InvitePage() {
  return (
    <Suspense>
      <InviteContent />
    </Suspense>
  );
}

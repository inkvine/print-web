"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { StaffPass } from "@/app/(auth)/staff-pass";
import { CheckingInvite, InviteRefused } from "../invite-states";
import { useInviteLink } from "../use-invite";
import { RejectInviteForm } from "./form";

function RejectInvite() {
  const link = useInviteLink();
  const [rejected, setRejected] = useState(false);

  if (rejected) {
    return (
      <StaffPass title="Invitation declined">
        <p className="-mt-1 leading-normal" aria-live="polite">
          No account was made, and the link no longer works.
        </p>
      </StaffPass>
    );
  }
  if (link.state === "checking") return <CheckingInvite />;
  if (link.state === "refused") return <InviteRefused />;

  return (
    <StaffPass
      title="Decline the invitation?"
      lines={link.email ? [["EMAIL", link.email]] : undefined}
      footer={
        <p>
          Changed your mind?{" "}
          <Link href={`/invite/accept?token=${encodeURIComponent(link.token)}`}>
            Accept it instead
          </Link>
        </p>
      }
    >
      <p className="-mt-1 leading-normal">
        You won&apos;t get a staff account, and the link stops working.
      </p>
      <RejectInviteForm token={link.token} onRejected={() => setRejected(true)} />
    </StaffPass>
  );
}

export default function RejectInvitePage() {
  return (
    <Suspense fallback={<CheckingInvite />}>
      <RejectInvite />
    </Suspense>
  );
}

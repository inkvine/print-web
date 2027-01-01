"use client";

import { Suspense } from "react";
import { AcceptInviteForm } from "./form";
import { CheckingInvite, InviteRefused } from "../invite-states";
import { useInviteLink } from "../use-invite";

function AcceptInvite() {
  const link = useInviteLink();
  if (link.state === "checking") return <CheckingInvite />;
  if (link.state === "refused") return <InviteRefused />;
  return <AcceptInviteForm token={link.token} email={link.email} />;
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<CheckingInvite />}>
      <AcceptInvite />
    </Suspense>
  );
}

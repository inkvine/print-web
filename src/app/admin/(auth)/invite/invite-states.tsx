import Link from "next/link";
import { StaffPass } from "@/app/(auth)/staff-pass";

export function CheckingInvite() {
  return (
    <StaffPass title="Checking your invitation…">
      <p className="text-muted-foreground">This takes a moment.</p>
    </StaffPass>
  );
}

/** Every reason in one line, and who can fix it. */
export function InviteRefused() {
  return (
    <StaffPass
      title={"This invitation can't be used"}
      footer={<Link href="/login">Go to staff sign-in</Link>}
    >
      <p className="-mt-1 leading-normal">
        It has expired, been used, or been withdrawn. Ask an administrator to send a new one.
      </p>
    </StaffPass>
  );
}

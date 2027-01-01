import { LoginForm } from "@/app/(auth)/login/form";
import { SignedOutNotice, TypedNote } from "@/app/(auth)/sign-in-notes";
import { StaffPass } from "@/app/(auth)/staff-pass";

/** Why they're signing in, said once, when the link says. */
function Note({ reason }: { reason?: string }) {
  if (reason === "session_expired") return <SignedOutNotice />;
  if (reason === "password_reset") {
    return <TypedNote>Your new password is saved. Sign in with it.</TypedNote>;
  }
  if (reason === "invite_accepted") {
    return <TypedNote>Your account is ready. Sign in with it.</TypedNote>;
  }
  return null;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; redirect?: string }>;
}) {
  const { reason, redirect } = await searchParams;

  return (
    <StaffPass
      title="Staff sign-in"
      footer={
        <p className="text-muted-foreground">
          Staff accounts are by invitation. To get one, ask an administrator.
        </p>
      }
    >
      <Note reason={reason} />
      <LoginForm
        section="admin"
        reason={reason}
        redirect={redirect}
        forgotPasswordHref="/forgot-password"
      />
    </StaffPass>
  );
}

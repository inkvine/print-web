import { ChangePasswordForm } from "@/app/(auth)/change-password/form";
import { getUserProfileCookie } from "@/lib/auth/server-cookie";
import { StaffPass } from "@/app/(auth)/staff-pass";
import { SignOutButton } from "./sign-out";

/** First sign-in on an account set up with a password someone gave them: they choose their
 *  own before anything else. Their name is printed on the pass. */
export default async function AdminChangePasswordPage() {
  const profile = await getUserProfileCookie();
  const name = [profile?.firstName, profile?.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  const lines: [string, string][] = [];
  if (name) lines.push(["NAME", name.toUpperCase()]);
  if (profile?.email) lines.push(["EMAIL", profile.email]);

  return (
    <StaffPass
      title="Choose your own password"
      lines={lines}
      footer={
        <p>
          Not you? <SignOutButton />
        </p>
      }
    >
      <p className="-mt-1 leading-normal">
        Your account was set up with a password someone gave you. Choose your own before you
        start.
      </p>
      <ChangePasswordForm redirectTo="/books" isFirstLogin />
    </StaffPass>
  );
}

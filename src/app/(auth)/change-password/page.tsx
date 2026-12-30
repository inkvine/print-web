import type { Metadata } from "next";
import Link from "next/link";
import { ReaderCard } from "../reader-card";
import { ChangePasswordForm } from "./form";

export const metadata: Metadata = { title: "Change your password" };

export default function ChangePasswordPage() {
  return (
    <ReaderCard
      title="Change your password"
      tilt={-0.7}
      footer={<Link href="/account">Back to your account</Link>}
    >
      <ChangePasswordForm />
    </ReaderCard>
  );
}

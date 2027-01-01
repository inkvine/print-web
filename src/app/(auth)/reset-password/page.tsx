import type { Metadata } from "next";
import { ResetPasswordFlow } from "./flow";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return <ResetPasswordFlow />;
}

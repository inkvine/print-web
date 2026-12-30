import type { Metadata } from "next";
import { ForgotPasswordFlow } from "./flow";

export const metadata: Metadata = { title: "Forgot your password?" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordFlow />;
}

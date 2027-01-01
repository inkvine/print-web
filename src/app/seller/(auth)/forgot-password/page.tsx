"use client";

import { ForgotPasswordFlow } from "@/app/(auth)/forgot-password/flow";
import { VineSheet } from "@/app/(auth)/vine-sheet";

export default function SellerForgotPasswordPage() {
  return <ForgotPasswordFlow Frame={VineSheet} />;
}

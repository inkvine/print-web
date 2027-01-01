"use client";

import { ResetPasswordFlow } from "@/app/(auth)/reset-password/flow";
import { VineSheet } from "@/app/(auth)/vine-sheet";

/** The store's side of a link to choose a new password, on the tag. */
export default function SellerResetPasswordPage() {
  return <ResetPasswordFlow Frame={VineSheet} />;
}

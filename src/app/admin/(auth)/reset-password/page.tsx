"use client";

import { ResetPasswordFlow } from "@/app/(auth)/reset-password/flow";
import { StaffPass } from "@/app/(auth)/staff-pass";

/** Staff's side of a link to choose a new password, on the pass. */
export default function AdminResetPasswordPage() {
  return <ResetPasswordFlow Frame={StaffPass} />;
}

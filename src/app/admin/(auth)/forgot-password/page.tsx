"use client";

import { ForgotPasswordFlow } from "@/app/(auth)/forgot-password/flow";
import { StaffPass } from "@/app/(auth)/staff-pass";

export default function AdminForgotPasswordPage() {
  return <ForgotPasswordFlow Frame={StaffPass} />;
}

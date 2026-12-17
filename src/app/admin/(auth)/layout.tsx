import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SectionAuthProvider } from "@/lib/auth/section-auth-provider";
import { BRAND } from "@/lib/business";
import { SECTION_NAME } from "@/lib/sections";

export const metadata: Metadata = { title: { absolute: `${BRAND} Admin` } };

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return (
    <SectionAuthProvider section="admin">
      <AuthShell title={SECTION_NAME.admin}>{children}</AuthShell>
    </SectionAuthProvider>
  );
}

"use client";

import { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { ApiStatusBanner } from "@/components/api-status-banner";

export function AuthShell({
  title,
  notice,
  children,
}: {
  title: string;
  notice?: ReactNode;
  children: ReactNode;
}) {
  const methods = useForm();

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex items-center gap-2 self-center font-medium">
        <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
          <BookOpen className="size-4" />
        </div>
        {title}
      </div>
      <FormProvider {...methods}>
        <div className="w-full max-w-sm">
          <ApiStatusBanner />
        </div>
        {children}
      </FormProvider>
      {notice ? (
        <div className="text-muted-foreground *:[a]:hover:text-primary max-w-sm text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
          {notice}
        </div>
      ) : null}
    </div>
  );
}

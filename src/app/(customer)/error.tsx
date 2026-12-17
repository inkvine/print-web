"use client";

import { Button } from "@/components/ui/button";
import { BUSINESS } from "@/lib/business";

export default function CustomerError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="storefront-paper min-h-[60vh]">
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-4xl font-bold tracking-tight">Something went wrong</h1>
        <p className="mt-3 text-muted-foreground">
          This page couldn&apos;t load. Try again in a moment. If it keeps happening, let us know.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => reset()}>Try again</Button>
          <Button asChild variant="outline">
            <a href={`mailto:${BUSINESS.supportEmail}`}>Email us</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BUSINESS } from "@/lib/business";

export default function CustomerNotFound() {
  return (
    <div className="storefront-paper min-h-[60vh]">
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">404</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-muted-foreground">
          The book, store or page may have been removed, or the link may be wrong.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/books">Browse books</Link>
          </Button>
          <Button asChild variant="outline">
            <a href={`mailto:${BUSINESS.supportEmail}`}>Email us</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

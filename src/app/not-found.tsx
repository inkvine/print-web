import Link from "next/link";
import { BRAND } from "@/lib/business";

/** Addresses that match no page at all; pages inside a section use that section's own. */
export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-lg font-semibold">{BRAND}</p>
      <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">The link may be wrong, or the page may have moved.</p>
      <Link href="/" className="underline underline-offset-4">
        Go to the home page
      </Link>
    </div>
  );
}

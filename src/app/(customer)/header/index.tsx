import Link from "next/link";
import { getSessionFromRequest } from "@/lib/auth/session-server";
import { BRAND } from "@/lib/business";
import { InkvineMark, Wordmark } from "../brand";
import { Actions } from "./actions";

/** The mark and wordmark, the way to the books, and the cart and account. The search is on
 *  the home page and the books page, not up here. */
export async function Header() {
  const session = await getSessionFromRequest();

  return (
    <header className="storefront-header sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:gap-8 sm:px-6">
        <Link
          href="/"
          aria-label={`${BRAND} home`}
          className="storefront-logo flex shrink-0 items-center gap-2"
        >
          <InkvineMark className="size-8 sm:size-[34px]" />
          <Wordmark className="text-[22px] sm:text-[25px]" />
        </Link>

        <nav aria-label="Main" className="text-[15px] font-semibold">
          <Link href="/books" className="inline-flex min-h-11 items-center hover:underline hover:underline-offset-4">
            <span className="sm:hidden">Books</span>
            <span className="hidden sm:inline">Browse books</span>
          </Link>
        </nav>

        <div className="ml-auto">
          <Actions session={session} />
        </div>
      </div>
    </header>
  );
}

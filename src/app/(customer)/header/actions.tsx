"use client";

import Link from "next/link";
import { ShoppingCart, User, ChevronDown, LogOut, Package, Store } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/auth/logout";
import { sectionUrl } from "@/lib/sections";
import type { Session } from "@/lib/auth/token";
import { useCart } from "@customer/cart";

interface ActionsProps {
  session: Session | null;
}

export function Actions({ session }: ActionsProps) {
  const { count, ready } = useCart();
  return (
    <div className="flex items-center gap-2 text-[15px] font-semibold sm:gap-4">
      <Link
        href="/cart"
        aria-label={`Cart${ready && count > 0 ? `, ${count} items` : ""}`}
        className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 hover:underline hover:underline-offset-4 sm:min-w-0"
      >
        <ShoppingCart className="size-5" strokeWidth={2} aria-hidden />
        <span className="hidden sm:inline" aria-hidden>
          Cart
        </span>
        {ready && count > 0 ? (
          <span
            aria-hidden
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground tabular-nums"
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </Link>
      {session ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="storefront-hover-surface worn-btn flex min-h-11 items-center gap-1 px-2"
              aria-label="Account menu"
            >
              <User className="size-5" aria-hidden />
              <ChevronDown className="size-3.5" aria-hidden />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/orders">
                <Package className="mr-2 h-4 w-4" />
                Orders
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/account">
                <User className="mr-2 h-4 w-4" />
                Account
              </Link>
            </DropdownMenuItem>
            {session.hasSeller && (
              // The seller portal is its own section with its own sign-in.
              <DropdownMenuItem asChild>
                <a href={sectionUrl("seller", "/login")}>
                  <Store className="mr-2 h-4 w-4" />
                  Seller portal
                </a>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild onClick={logout}>
              <div className="flex items-center">
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
          {/* On a phone there's room for one: signing in, which links on to creating an account. */}
          <Link
            href="/login"
            className="worn-btn inline-flex min-h-11 items-center bg-primary px-4 text-primary-foreground transition-opacity hover:opacity-90 sm:bg-transparent sm:px-0 sm:text-foreground sm:hover:underline sm:hover:underline-offset-4 sm:hover:opacity-100"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="worn-btn hidden min-h-11 items-center bg-primary px-[18px] text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex"
          >
            Create account
          </Link>
        </>
      )}
    </div>
  );
}

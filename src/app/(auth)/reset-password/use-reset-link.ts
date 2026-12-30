"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { validatePasswordResetToken } from "@/lib/api/password";

/** Where a link to choose a new password stands: being checked, good to use, or why not. */
export type ResetLink =
  | { state: "checking" }
  | { state: "ready"; token: string }
  | { state: "expired" | "used" | "broken" };

/** Checks the `token` in the link once. The API says why a link is refused only in words, so
 *  expired and used links are read from them; anything else is a broken link. */
export function useResetLink(): ResetLink {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [link, setLink] = useState<ResetLink>(
    token ? { state: "checking" } : { state: "broken" },
  );

  useEffect(() => {
    if (!token) {
      setLink({ state: "broken" });
      return;
    }
    let live = true;
    validatePasswordResetToken(token)
      .then((response) => {
        if (!live) return;
        if (response.valid) {
          setLink({ state: "ready", token });
          return;
        }
        // "This reset token has expired" / "...has already been used"; an unknown token gets
        // "Invalid or expired reset token", which is a broken link.
        const message = (response.message ?? "").toLowerCase();
        setLink({
          state: message.includes("has expired")
            ? "expired"
            : message.includes("been used")
              ? "used"
              : "broken",
        });
      })
      .catch(() => {
        if (live) setLink({ state: "broken" });
      });
    return () => {
      live = false;
    };
  }, [token]);

  return link;
}

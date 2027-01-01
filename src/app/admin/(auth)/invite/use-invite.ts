"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { validatePlatformInvite } from "@/app/admin/lib/api/platform";

/** Where a staff invitation link stands: being checked, good to use, or not. */
export type InviteLink =
  | { state: "checking" }
  | { state: "ready"; token: string; email: string | null }
  | { state: "refused" };

/** Checks the `token` in the link once. Expired, used, withdrawn and unknown links are all
 *  refused alike: the fix is the same, a new invitation from an administrator. */
export function useInviteLink(): InviteLink {
  const token = useSearchParams().get("token");
  const [link, setLink] = useState<InviteLink>(
    token ? { state: "checking" } : { state: "refused" },
  );

  useEffect(() => {
    if (!token) {
      setLink({ state: "refused" });
      return;
    }
    let live = true;
    validatePlatformInvite(token)
      .then((response) => {
        if (!live) return;
        setLink(
          response.valid
            ? { state: "ready", token, email: response.invite?.email ?? null }
            : { state: "refused" },
        );
      })
      .catch(() => {
        if (live) setLink({ state: "refused" });
      });
    return () => {
      live = false;
    };
  }, [token]);

  return link;
}

"use client";

import { endSectionSession } from "@/lib/auth/logout";
import { LOGIN_PATH } from "@/lib/sections";

/** For someone who finds another person's name on the pass. */
export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={async () => {
        await endSectionSession();
        window.location.assign(LOGIN_PATH);
      }}
      className="font-bold underline decoration-[1.5px] underline-offset-4"
    >
      Sign out
    </button>
  );
}

import type { ReactNode } from "react";

/** Why they're back at sign-in after a session ran out: said once, in ochre. */
export function SignedOutNotice() {
  return (
    <p className="notice px-3 py-2.5 text-sm leading-snug">
      <strong>You were signed out</strong> after a while away. Sign in again to
      carry on.
    </p>
  );
}

/** One line typed on the card: what just happened, or why they're here. */
export function TypedNote({ children }: { children: ReactNode }) {
  return (
    <p className="font-typed text-[13px] tracking-[0.04em]">{children}</p>
  );
}

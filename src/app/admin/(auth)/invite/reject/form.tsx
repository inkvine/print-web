"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { rejectPlatformInvite } from "@/app/admin/lib/api/platform";
import { apiFetch } from "@/lib/api";

/** Declining loses nothing, so the button is ink, not red. */
export function RejectInviteForm({
  token,
  onRejected,
}: {
  token: string;
  onRejected: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reject = async () => {
    setIsSubmitting(true);
    try {
      const request = rejectPlatformInvite({ token });
      await apiFetch(request.endpoint, { method: request.method, body: request.body });
      onRejected();
    } catch {
      // Error toast is handled by apiFetch
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      type="button"
      className="worn-btn min-h-12 w-full text-base font-bold"
      disabled={isSubmitting}
      onClick={reject}
    >
      {isSubmitting ? "Declining…" : "Decline the invitation"}
    </Button>
  );
}

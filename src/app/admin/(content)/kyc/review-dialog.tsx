"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { REVIEW_NOTE_MAX } from "@/lib/api/kyc";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  destructive: boolean;
  pending: boolean;
  onConfirm: (note: string) => void;
};

/** Confirms a staff decision. The note is required: it's kept with the decision. */
export function ReviewDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  pending,
  onConfirm,
}: Props) {
  const [note, setNote] = useState("");
  const trimmed = note.trim();

  function close(next: boolean) {
    if (!next) setNote("");
    onOpenChange(next);
  }

  return (
    <Modal
      open={open}
      onOpenChange={close}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      confirmVariant={destructive ? "destructive" : "default"}
      confirmDisabled={!trimmed}
      confirmPending={pending}
      onSubmit={(event) => {
        event.preventDefault();
        if (trimmed) onConfirm(trimmed);
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="kyc-review-note">Note</Label>
        <Textarea
          id="kyc-review-note"
          rows={3}
          maxLength={REVIEW_NOTE_MAX}
          autoFocus
          placeholder="What you checked and why you decided this. It's kept with the decision."
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </Modal>
  );
}

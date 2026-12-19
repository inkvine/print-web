"use client";

import { useState, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";

/** The backend keeps up to this much of a staff note. */
export const DECISION_NOTE_MAX = 512;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  destructive: boolean;
  pending: boolean;
  onConfirm: (note: string) => void;
  /** Off only where the backend takes a decision without one. */
  noteRequired?: boolean;
  notePlaceholder?: string;
  /** Shown above the note, e.g. what to check first. */
  children?: ReactNode;
};

/** Confirms a staff decision. The note is kept with it. */
export function DecisionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  pending,
  onConfirm,
  noteRequired = true,
  notePlaceholder = "What you checked and why you decided this. It's kept with the decision.",
  children,
}: Props) {
  const [note, setNote] = useState("");
  const trimmed = note.trim();
  const ready = !noteRequired || trimmed.length > 0;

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
      confirmDisabled={!ready}
      confirmPending={pending}
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onConfirm(trimmed);
      }}
    >
      <div className="space-y-3">
        {children}
        <div className="space-y-2">
          <Label htmlFor="staff-decision-note">
            {noteRequired ? "Note" : "Note (optional)"}
          </Label>
          <Textarea
            id="staff-decision-note"
            rows={3}
            maxLength={DECISION_NOTE_MAX}
            autoFocus
            placeholder={notePlaceholder}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}

"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The store's photos of one copy, in a lightbox: arrow keys move between them, Escape
 * closes, and focus goes back to the photo that opened it. Built on Radix Dialog for its
 * focus trap, scroll lock and aria-modal, which components/ui/dialog.tsx doesn't have.
 */
export function OfferPhotos({
  photos,
  label,
  worn = null,
}: {
  photos: string[];
  label: string;
  /** A pre-loved copy's worn corners (a `.worn-*` class); none for a new one. */
  worn?: string | null;
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  if (photos.length === 0) return null;

  const count = photos.length;
  const go = (next: number) => setIndex((next + count) % count);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setIndex(0);
      }}
    >
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={cn(
            "cover group block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            worn && ["cover-worn", worn],
          )}
          aria-label={`See the store's ${count === 1 ? "photo" : `${count} photos`} of ${label}`}
        >
          <img
            src={photos[0]}
            alt=""
            className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute inset-x-0 bottom-0 bg-[rgba(47,50,71,0.82)] px-1.5 py-1 text-center text-[11px] font-semibold text-[var(--sheet)]">
            Store&apos;s photo{count > 1 ? ` · ${count}` : ""}
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/85" />
        <Dialog.Content
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4 outline-none"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              go(index + 1);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              go(index - 1);
            }
          }}
        >
          <Dialog.Title className="sr-only">The store&apos;s photos of {label}</Dialog.Title>
          <Dialog.Description className="sr-only">
            Use the arrow keys to move between photos.
          </Dialog.Description>
          <Dialog.Close
            className="absolute right-4 top-4 flex size-10 items-center justify-center text-white hover:bg-white/10"
            aria-label="Close"
          >
            <X className="size-6" aria-hidden />
          </Dialog.Close>

          <div className="relative flex w-full max-w-3xl flex-1 items-center justify-center">
            {count > 1 ? (
              <button
                type="button"
                onClick={() => go(index - 1)}
                className="absolute left-0 flex size-11 items-center justify-center text-white hover:bg-white/10"
                aria-label="Previous photo"
              >
                <ChevronLeft className="size-7" aria-hidden />
              </button>
            ) : null}
            <img
              src={photos[index]}
              alt={`Photo ${index + 1} of ${count}`}
              className="max-h-[75vh] max-w-full object-contain"
            />
            {count > 1 ? (
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="absolute right-0 flex size-11 items-center justify-center text-white hover:bg-white/10"
                aria-label="Next photo"
              >
                <ChevronRight className="size-7" aria-hidden />
              </button>
            ) : null}
          </div>

          {count > 1 ? (
            <>
              <p className="text-sm text-white/80" aria-live="polite">
                {index + 1} of {count}
              </p>
              <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                {photos.map((photo, i) => (
                  <button
                    key={photo}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Photo ${i + 1}`}
                    aria-current={i === index}
                    className={cn(
                      "size-14 shrink-0 overflow-hidden border-2",
                      i === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    <img src={photo} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

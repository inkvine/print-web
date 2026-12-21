"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** A long text cut to six lines, with "Read more" only when it's actually cut. */
export function ReadMore({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (node && !open) setClamped(node.scrollHeight > node.clientHeight + 1);
  }, [text, open]);

  return (
    <div>
      <p
        ref={ref}
        className={`max-w-2xl whitespace-pre-line text-base leading-relaxed text-muted-foreground ${open ? "" : "line-clamp-6"}`}
      >
        {text}
      </p>
      {clamped || open ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="mt-2 text-sm font-medium text-accent underline underline-offset-2"
        >
          {open ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}

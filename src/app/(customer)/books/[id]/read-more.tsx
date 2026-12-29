"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** A long text cut to four lines, so the copies and the buy box stay in view, with "Read
 *  more" only when it's actually cut. */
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
        className={`max-w-[560px] whitespace-pre-line text-base leading-[1.65] ${open ? "" : "line-clamp-4"}`}
      >
        {text}
      </p>
      {clamped || open ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="mt-2 text-sm font-bold text-accent underline decoration-[1.5px] underline-offset-4 hover:decoration-2"
        >
          {open ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}

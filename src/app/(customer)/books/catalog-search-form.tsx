"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type CatalogSearchFormProps = {
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSubmitQuery?: (query: string) => void;
  size?: "default" | "hero";
};

export function CatalogSearchForm({
  className,
  inputClassName,
  placeholder = "Search by title, author, or genre…",
  defaultValue = "",
  value: controlledValue,
  onChange,
  onSubmitQuery,
  size = "default",
}: CatalogSearchFormProps) {
  const router = useRouter();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const query = controlledValue ?? internalValue;

  function setQuery(next: string) {
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (onSubmitQuery) {
      onSubmitQuery(q);
      return;
    }
    router.push(q ? `/books?q=${encodeURIComponent(q)}` : "/books");
  }

  const isHero = size === "hero";

  // The hero has a Search button; the books page searches as you type and on Enter.
  return (
    <form onSubmit={onSubmit} role="search" className={cn("flex w-full flex-wrap gap-2.5", className)}>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Search books"
        className={cn(
          "field min-w-0 flex-[1_1_17.5rem] px-4",
          isHero ? "min-h-[52px] px-[18px] text-base" : "min-h-12 text-[15px]",
          inputClassName,
        )}
      />
      {isHero ? (
        <button
          type="submit"
          className="worn-btn min-h-[52px] bg-accent px-6 text-base font-bold text-accent-foreground transition-opacity hover:opacity-90"
        >
          Search
        </button>
      ) : null}
    </form>
  );
}

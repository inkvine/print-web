"use client";

import { useEffect, useRef, useState } from "react";
import { CatalogSearchForm } from "./catalog-search-form";

const DEBOUNCE_MS = 400;

/**
 * Searches as you type, after a pause, and at once on Enter. `onSearch` replaces the URL;
 * a search the URL brings (Back, "Clear all") fills the box, but the answer to the user's
 * own typing doesn't overwrite what they've typed since.
 */
export function BrowseSearch({
  query,
  onSearch,
  className,
}: {
  query: string;
  onSearch: (query: string) => void;
  className?: string;
}) {
  const [value, setValue] = useState(query);
  const sent = useRef(query);

  useEffect(() => {
    if (query !== sent.current) setValue(query);
    sent.current = query;
  }, [query]);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === sent.current) return;
    const timer = setTimeout(() => {
      sent.current = trimmed;
      onSearch(trimmed);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, onSearch]);

  return (
    <CatalogSearchForm
      className={className}
      value={value}
      onChange={setValue}
      onSubmitQuery={(trimmed) => {
        if (trimmed === sent.current) return;
        sent.current = trimmed;
        onSearch(trimmed);
      }}
    />
  );
}

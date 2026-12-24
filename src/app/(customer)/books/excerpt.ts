/** The start of a description, cut at `maxLength` with an ellipsis. */
export function bookExcerpt(
  description: string | null | undefined,
  maxLength = 200,
): string | null {
  const trimmed = description?.trim();
  if (!trimmed) return null;
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength).trim()}…`;
}

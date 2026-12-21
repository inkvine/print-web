/** "en" → "English". Always in English, so server and browser render the same; the code
 *  itself if unknown. */
export function languageName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

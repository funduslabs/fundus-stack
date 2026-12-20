/**
 * The words of a text, split at spaces, line breaks and commas.
 *
 * @param text What was typed.
 * @returns The words, without empty ones.
 */
export function wordsOf(text: string): string[] {
  return text.split(/[\s,]+/u).filter((word) => word !== "");
}

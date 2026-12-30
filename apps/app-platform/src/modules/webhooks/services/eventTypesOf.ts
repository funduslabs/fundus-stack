/**
 * The event types in the entries of the field: a pasted text can hold several, separated by spaces.
 *
 * @param entries The entries of the field.
 * @returns The event types, each once.
 */
export function eventTypesOf(entries: readonly string[]): string[] {
  return [...new Set(entries.flatMap((entry) => entry.split(/[\s,]+/u)).filter((entry) => entry !== ""))];
}

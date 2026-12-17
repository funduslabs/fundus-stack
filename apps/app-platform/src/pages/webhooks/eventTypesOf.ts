/**
 * The entries of the event types field: one per line or separated by commas.
 *
 * @param text The text of the field.
 * @returns The event types, without empty entries.
 */
export function eventTypesOf(text: string): string[] {
  return text
    .split(/[\s,]+/u)
    .map((eventType) => eventType.trim())
    .filter((eventType) => eventType !== "");
}

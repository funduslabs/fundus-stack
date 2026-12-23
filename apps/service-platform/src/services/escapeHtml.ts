/** The characters HTML needs escaped in text and attribute values. */
const ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
} as const;

/**
 * Text that HTML shows as it is, in an element or in a quoted attribute.
 *
 * @param value - The text, such as the name of an organization.
 * @returns The text with `&`, `<`, `>`, `"` and `'` escaped.
 */
export function escapeHtml(value: string): string {
  return value.replaceAll(/[&<>"']/gu, (character) => ESCAPES[character] ?? character);
}

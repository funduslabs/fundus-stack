/** A `{field}` placeholder. */
const PLACEHOLDER_PATTERN = /\{([A-Za-z][A-Za-z0-9_]*)\}/gu;

/**
 * The field names of the `{field}` placeholders in a notification
 * template, or `undefined` when `{` or `}` appear outside a placeholder.
 *
 * @param template - The title or body text of a notification.
 * @returns The field names in the order they appear, or `undefined` when the template has a stray brace.
 */
export function placeholdersOf(template: string): string[] | undefined {
  const literal = template.replaceAll(PLACEHOLDER_PATTERN, "");
  if (literal.includes("{") || literal.includes("}")) return undefined;
  return [...template.matchAll(PLACEHOLDER_PATTERN)].map((match) => match[1] ?? "");
}

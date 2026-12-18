/** A `{field}` placeholder. */
const PLACEHOLDER_PATTERN = /\{([A-Za-z][A-Za-z0-9_]*)\}/gu;

/**
 * The field names of the `{field}` placeholders in a notification
 * template, or `undefined` when `{` or `}` appear outside a placeholder.
 */
export function placeholdersOf(template: string): string[] | undefined {
  const literal = template.replaceAll(PLACEHOLDER_PATTERN, "");
  if (literal.includes("{") || literal.includes("}")) return undefined;
  return [...template.matchAll(PLACEHOLDER_PATTERN)].map((match) => match[1] ?? "");
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * Whether a text is written like a UUID (8-4-4-4-12 hexadecimal digits).
 *
 * @param value - The text to test.
 * @returns `true` when the text has the UUID form, whatever its version.
 */
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

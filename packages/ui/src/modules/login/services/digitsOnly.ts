/**
 * Keeps the digits of what was typed or pasted, at most six.
 *
 * @param value The text of the field.
 * @returns Its first six digits.
 */
export function digitsOnly(value: string): string {
  return value.replaceAll(/\D/g, "").slice(0, 6);
}

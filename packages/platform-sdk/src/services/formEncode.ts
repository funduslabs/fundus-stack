/**
 * Form-urlencodes a client id or secret for HTTP Basic (RFC 6749 §2.3.1).
 *
 * @param value - The client id or secret in plain text.
 * @returns The value with every character that a form body reserves percent-encoded.
 */
export function formEncode(value: string): string {
  return new URLSearchParams({ value }).toString().slice("value=".length);
}

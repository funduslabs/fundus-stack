/** Form-urlencodes a client id or secret for HTTP Basic (RFC 6749 §2.3.1). */
export function formEncode(value: string): string {
  return new URLSearchParams({ value }).toString().slice("value=".length);
}

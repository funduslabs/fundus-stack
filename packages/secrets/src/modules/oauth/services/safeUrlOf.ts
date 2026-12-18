/**
 * The origin of an HTTP(S) URL, for error details: path, query, user info
 * and fragment may hold credentials and are left out. `undefined` for
 * anything else.
 */
export function safeUrlOf(text: string): string | undefined {
  const url = URL.parse(text);
  return url !== null && (url.protocol === "https:" || url.protocol === "http:") ? url.origin : undefined;
}

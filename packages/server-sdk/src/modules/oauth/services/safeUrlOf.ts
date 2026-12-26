/**
 * The origin of an HTTP(S) URL, for error details: path, query, user info
 * and fragment may hold credentials and are left out. `undefined` for
 * anything else.
 *
 * @param text - The URL text, possibly from a target.
 * @returns The origin, or `undefined` when the text is not an HTTP(S) URL.
 */
export function safeUrlOf(text: string): string | undefined {
  const url = URL.parse(text);
  return url !== null && (url.protocol === "https:" || url.protocol === "http:") ? url.origin : undefined;
}

/**
 * Whether a text is an http(s) URL; the platform decides whether it delivers to it.
 *
 * @param text The text of the field.
 * @returns `true` for an `https:` or `http:` URL.
 */
export function isWebUrl(text: string): boolean {
  if (!URL.canParse(text)) return false;
  const { protocol } = new URL(text);
  return protocol === "https:" || protocol === "http:";
}

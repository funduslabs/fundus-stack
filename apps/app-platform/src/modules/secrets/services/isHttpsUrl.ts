/**
 * Whether a text is an `https` URL; the platform decides whether it accepts it.
 *
 * @param text The text of the field.
 * @returns `true` for an `https:` URL.
 */
export function isHttpsUrl(text: string): boolean {
  return URL.canParse(text) && new URL(text).protocol === "https:";
}

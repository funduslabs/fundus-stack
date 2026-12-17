/**
 * Whether a text is an `https` URL without user name, password, query or
 * fragment; the platform decides whether it reaches the address.
 *
 * @param text The text of the field.
 * @returns `true` for such a URL.
 */
export function isServiceUrl(text: string): boolean {
  if (!URL.canParse(text)) return false;
  const url = new URL(text);
  return (
    url.protocol === "https:" &&
    url.username === "" &&
    url.password === "" &&
    url.search === "" &&
    url.hash === ""
  );
}

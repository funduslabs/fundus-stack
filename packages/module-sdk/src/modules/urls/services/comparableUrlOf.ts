/**
 * A URL in the form in which two spellings of the same one are equal: with
 * or without a trailing slash, a default port or capitals in the host.
 *
 * @param url The URL as somebody wrote it.
 * @returns The URL without a trailing slash in its path; `undefined` for a text that is no URL.
 */
export function comparableUrlOf(url: string): string | undefined {
  if (!URL.canParse(url)) return undefined;
  const { protocol, username, password, host, pathname, search, hash } = new URL(url);
  const credentials = username === "" && password === "" ? "" : `${username}:${password}@`;
  return `${protocol}//${credentials}${host}${pathname.replace(/\/$/u, "")}${search}${hash}`;
}

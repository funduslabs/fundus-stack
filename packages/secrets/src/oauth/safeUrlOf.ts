/**
 * Origin and path of a URL, for error details: user info, query and
 * fragment may hold credentials and are left out. `undefined` for text
 * that is not a URL.
 */
export function safeUrlOf(text: string): string | undefined {
  try {
    const url = new URL(text);
    return `${url.protocol}//${url.host}${url.pathname}`;
  } catch {
    return undefined;
  }
}

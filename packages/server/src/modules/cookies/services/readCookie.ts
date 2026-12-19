/**
 * Reads one cookie from the `Cookie` header of a request; `undefined` when
 * it was not sent.
 *
 * @param request - The request whose `Cookie` header is read.
 * @param name - The name of the cookie.
 * @returns The value of the cookie, or `undefined` when it was not sent.
 */
export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie");
  if (header === null) return undefined;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator > 0 && part.slice(0, separator).trim() === name) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return undefined;
}

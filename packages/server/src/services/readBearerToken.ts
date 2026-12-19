/** `Authorization: Bearer <token>` (RFC 6750 §2.1), the token made of token68 characters. */
const BEARER = /^Bearer +([\w.~+/-]+=*)$/iu;

/**
 * The bearer token of the request's `Authorization` header, or `undefined`
 * when there is none or the header has another form.
 *
 * @param request - The request.
 * @param name - The header to read; `proxy-authorization` (RFC 9110 §11.7)
 *   where `Authorization` is meant for somebody else, as on the way out.
 * @returns The token without the `Bearer` scheme, or `undefined` when the header is missing or has another form.
 */
export function readBearerToken(
  request: Request,
  name: "authorization" | "proxy-authorization" = "authorization",
): string | undefined {
  const header = request.headers.get(name);
  if (header === null) return undefined;
  return BEARER.exec(header.trim())?.[1];
}

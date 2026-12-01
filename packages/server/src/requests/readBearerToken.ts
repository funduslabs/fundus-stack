/** `Authorization: Bearer <token>` (RFC 6750 §2.1), the token made of token68 characters. */
const BEARER = /^Bearer +([\w.~+/-]+=*)$/iu;

/**
 * The bearer token of the request's `Authorization` header, or `undefined`
 * when there is none or the header has another form.
 */
export function readBearerToken(request: Request): string | undefined {
  const header = request.headers.get("authorization");
  if (header === null) return undefined;
  return BEARER.exec(header.trim())?.[1];
}

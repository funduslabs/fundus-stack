import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `401` `invalid_token` of a resource that takes OAuth access tokens
 * (RFC 6750 §3.1), with `WWW-Authenticate` and `Cache-Control: no-store`.
 *
 * @param description - Why the token is refused, sent as the detail.
 * @returns The request error.
 */
export function invalidTokenError(description: string): IRequestError {
  return {
    code: "invalid_token",
    detail: description,
    headers: { "www-authenticate": 'Bearer error="invalid_token"', "cache-control": "no-store" },
  };
}

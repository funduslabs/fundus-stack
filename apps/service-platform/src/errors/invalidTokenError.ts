import type { IRequestError } from "@fundusstack/server";

/**
 * The `401` `invalid_token` of a resource that takes OAuth access tokens
 * (RFC 6750 §3.1), with `WWW-Authenticate` and `Cache-Control: no-store`.
 */
export function invalidTokenError(description: string): IRequestError {
  return {
    code: "invalid_token",
    detail: description,
    headers: { "www-authenticate": 'Bearer error="invalid_token"', "cache-control": "no-store" },
  };
}

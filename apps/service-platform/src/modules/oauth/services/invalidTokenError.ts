import { FundusError } from "@fundusstack/core";

/**
 * The `401` `invalid_token` of a resource that takes OAuth access tokens
 * (RFC 6750 §3.1), with `WWW-Authenticate` and `Cache-Control: no-store`.
 */
export function invalidTokenError(description: string): FundusError {
  return new FundusError("invalid_token", description, {
    status: 401,
    details: {
      headers: { "www-authenticate": 'Bearer error="invalid_token"', "cache-control": "no-store" },
    },
  });
}

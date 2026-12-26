import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * An OAuth error of the token endpoint (RFC 6749 §5.2): `400` with the
 * error code, or `401` `invalid_client` with `WWW-Authenticate`. Both are
 * `Cache-Control: no-store`.
 *
 * @param code - The OAuth error code, e.g. `invalid_grant` or `invalid_client`.
 * @param description - The human-readable reason, sent as the detail.
 * @returns The request error with its headers.
 */
export function oauthError(code: IErrorCode, description: string): IRequestError {
  const isUnauthorized = code === "invalid_client";
  return {
    code,
    detail: description,
    headers: {
      "cache-control": "no-store",
      ...(isUnauthorized ? { "www-authenticate": 'Basic realm="fundus"' } : {}),
    },
  };
}

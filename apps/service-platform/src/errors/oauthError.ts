import type { IErrorCode } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";

/**
 * An OAuth error of the token endpoint (RFC 6749 §5.2): `400` with the
 * error code, or `401` `invalid_client` with `WWW-Authenticate`. Both are
 * `Cache-Control: no-store`.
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

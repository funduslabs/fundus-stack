import { FundusError, type IErrorCode } from "@fundusstack/core";

/**
 * An OAuth error of the token endpoint (RFC 6749 §5.2): `400` with the
 * error code, or `401` `invalid_client` with `WWW-Authenticate`. Both are
 * `Cache-Control: no-store`.
 */
export function oauthError(code: IErrorCode, description: string): FundusError {
  const unauthorized = code === "invalid_client";
  return new FundusError(code, description, {
    status: unauthorized ? 401 : 400,
    details: {
      headers: {
        "cache-control": "no-store",
        ...(unauthorized ? { "www-authenticate": 'Basic realm="fundus"' } : {}),
      },
    },
  });
}

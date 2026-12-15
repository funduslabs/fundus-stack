import type { FundusError } from "@fundusstack/core";
import type { OAuthErrorBody } from "./interfaces/OAuthErrorBody.ts";

/**
 * Turns a `FundusError` into an OAuth error body (RFC 6749 §5.2) for the
 * OAuth and OpenID Connect endpoints. A code the document allows (`codes`)
 * is kept; anything else becomes `invalid_request`.
 */
export function toOAuthError(error: FundusError, codes: readonly string[]): OAuthErrorBody {
  return {
    error: codes.includes(error.code) ? error.code : "invalid_request",
    error_description: error.message,
  };
}

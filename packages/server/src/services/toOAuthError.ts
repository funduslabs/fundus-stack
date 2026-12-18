import type { ResponseError } from "../interfaces/ResponseError.ts";
import type { OAuthErrorBody } from "../interfaces/OAuthErrorBody.ts";

/**
 * Turns a response error into an OAuth error body (RFC 6749 §5.2) for the
 * OAuth and OpenID Connect endpoints. A code the document allows (`codes`)
 * is kept; anything else becomes `invalid_request`.
 */
export function toOAuthError(error: ResponseError, codes: readonly string[]): OAuthErrorBody {
  return {
    error: codes.includes(error.code) ? error.code : "invalid_request",
    error_description: error.detail,
  };
}

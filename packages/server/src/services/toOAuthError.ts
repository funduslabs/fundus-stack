import type { IResponseError } from "../interfaces/IResponseError.ts";
import type { IOAuthErrorBody } from "../interfaces/IOAuthErrorBody.ts";

/**
 * Turns a response error into an OAuth error body (RFC 6749 §5.2) for the
 * OAuth and OpenID Connect endpoints. A code the document allows (`codes`)
 * is kept; anything else becomes `invalid_request`.
 */
export function toOAuthError(error: IResponseError, codes: readonly string[]): IOAuthErrorBody {
  return {
    error: codes.includes(error.code) ? error.code : "invalid_request",
    error_description: error.detail,
  };
}

import type { IResponseError } from "../interfaces/IResponseError.ts";
import type { IOAuthErrorBody } from "../interfaces/IOAuthErrorBody.ts";

/**
 * Turns a response error into an OAuth error body (RFC 6749 §5.2) for the
 * OAuth and OpenID Connect endpoints. A code the document allows (`codes`)
 * is kept; anything else becomes `invalid_request`.
 *
 * @param error - The error of the response.
 * @param codes - The error codes the endpoint's document allows.
 * @returns The body with `error` and `error_description`.
 */
export function toOAuthError(error: IResponseError, codes: readonly string[]): IOAuthErrorBody {
  return {
    error: codes.includes(error.code) ? error.code : "invalid_request",
    error_description: error.detail,
  };
}

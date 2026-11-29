import type { FundusError } from "@fundusstack/core";
import type { OAuthError } from "../../generated/interfaces/OAuthError.ts";
import { oAuthErrorSchema } from "../../generated/schemas/oAuthErrorSchema.ts";

/**
 * Turns a `FundusError` into an OAuth error body (RFC 6749 §5.2) for the
 * OAuth and OpenID Connect endpoints. A code that is an OAuth error code is
 * kept; anything else becomes `invalid_request`.
 */
export function toOAuthError(error: FundusError): OAuthError {
  const code = oAuthErrorSchema.shape.error.safeParse(error.code);
  return {
    error: code.success ? code.data : "invalid_request",
    error_description: error.message,
  };
}

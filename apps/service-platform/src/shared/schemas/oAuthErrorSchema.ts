import { z } from "zod";

/**
 * The OpenAPI component `OAuthError` (RFC 6749 §5.2, RFC 6750 §3.1,
 * RFC 7591 §3.2.2): the error body of the OAuth and OpenID Connect
 * endpoints. The HTTP layer writes their errors in this format
 * (`server.oauthErrors`).
 */
export const oAuthErrorSchema = z.object({
  error: z.enum([
    "invalid_request",
    "invalid_client",
    "invalid_grant",
    "unauthorized_client",
    "unsupported_grant_type",
    "unsupported_token_type",
    "invalid_scope",
    "invalid_target",
    "invalid_redirect_uri",
    "invalid_client_metadata",
    "invalid_token",
    "rate_limited",
  ]),
  /**
   * Human-readable, English; not for display to end users.
   */
  error_description: z.string().optional(),
});

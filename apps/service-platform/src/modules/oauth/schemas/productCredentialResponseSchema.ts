import { z } from "zod";

/**
 * Response to `client_credentials`, `token-exchange` and `jwt-bearer`; no refresh token.
 *
 * The OpenAPI component `ProductCredentialResponse`.
 */
export const productCredentialResponseSchema = z.object({
  /**
   * A JWT with `ProductCredentialClaims`, signed with a key of `/auth/oauth/jwks`. A service sends it as `Authorization: Bearer` to the receiver in its `aud`; to this API it sends the one with `aud: platform` (security scheme `productJwt`). A service account of a tenant gets an opaque `fcat_…` token instead (security scheme `bearerToken`).
   */
  access_token: z.string(),
  /**
   * Only a token exchange names it (RFC 8693 §2.2.1).
   */
  issued_token_type: z.literal("urn:ietf:params:oauth:token-type:access_token").optional(),
  token_type: z.literal("Bearer"),
  /**
   * Seconds; at most 60 for the JWT of a service, the installation's access token lifetime for a service account.
   *
   * @example 60
   */
  expires_in: z.int(),
});

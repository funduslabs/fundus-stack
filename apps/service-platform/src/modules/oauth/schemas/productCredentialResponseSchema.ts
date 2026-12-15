import { z } from "zod";

/**
 * Response to `client_credentials` and `token-exchange`; no refresh token.
 *
 * The OpenAPI component `ProductCredentialResponse`.
 */
export const productCredentialResponseSchema = z.object({
  /**
   * A JWT with `ProductCredentialClaims`, signed with a key of `/auth/oauth/jwks`. A service sends it as `Authorization: Bearer` to the receiver in its `aud`; to this API it sends the one with `aud: platform` (security scheme `productJwt`).
   */
  access_token: z.string(),
  /**
   * Only a token exchange names it (RFC 8693 §2.2.1).
   */
  issued_token_type: z.literal("urn:ietf:params:oauth:token-type:access_token").optional(),
  token_type: z.literal("Bearer"),
  /**
   * Seconds; at most 60.
   *
   * @example 60
   */
  expires_in: z.int(),
});

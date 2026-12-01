import { z } from "zod";

/**
 * Response to `client_credentials`; no refresh token.
 *
 * The OpenAPI component `ProductCredentialResponse`.
 */
export const productCredentialResponseSchema = z.object({
  /**
   * A JWT with `ProductCredentialClaims`, signed with a key of `/auth/oauth/jwks`. Products send it as `Authorization: Bearer` to this API (security scheme `productJwt`).
   */
  access_token: z.string(),
  token_type: z.literal("Bearer"),
  /**
   * Seconds; five minutes.
   *
   * @example 300
   */
  expires_in: z.int(),
});

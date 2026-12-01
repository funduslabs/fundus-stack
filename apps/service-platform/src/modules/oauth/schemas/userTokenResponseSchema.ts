import { z } from "zod";

/**
 * Response to `authorization_code` and `refresh_token`.
 *
 * The OpenAPI component `UserTokenResponse`.
 */
export const userTokenResponseSchema = z.object({
  /**
   * Opaque, stored hashed. With `resource`, bound to that product: the proxy exchanges it for the product JWT with the client in `act` (ADR G-0012 §7.6). Without `resource`, valid only at `/auth/oauth/userinfo`.
   */
  access_token: z.string(),
  token_type: z.literal("Bearer"),
  /**
   * Seconds; one hour.
   *
   * @example 3600
   */
  expires_in: z.int(),
  /**
   * Opaque, single use, rotated on every refresh. Expires after 30 days without use and with the consent.
   */
  refresh_token: z.string(),
  /**
   * Only when `scope` contains `openid`; see `IdTokenClaims`. Refreshing re-issues it with the current claims.
   */
  id_token: z.string().optional(),
  /**
   * Granted identity scopes, space-separated; absent without `openid`.
   *
   * @example "openid email profile"
   */
  scope: z.string().optional(),
});

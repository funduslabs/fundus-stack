import { z } from "zod";

/**
 * The OpenAPI component `RefreshTokenRequest`.
 */
export const refreshTokenRequestSchema = z.object({
  grant_type: z.literal("refresh_token"),
  refresh_token: z.string(),
  /**
   * Public clients, and optional next to `client_assertion`.
   */
  client_id: z.string().optional(),
  /**
   * `urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.
   */
  client_assertion_type: z.string().optional(),
  /**
   * The signed assertion of a client with `private_key_jwt` (RFC 7523).
   */
  client_assertion: z.string().optional(),
  /**
   * Optional; must equal the `resource` of the grant.
   */
  resource: z.url().optional(),
});

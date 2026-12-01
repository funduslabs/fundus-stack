import { z } from "zod";

/**
 * The OpenAPI component `RefreshTokenRequest`.
 */
export const refreshTokenRequestSchema = z.object({
  grant_type: z.literal("refresh_token"),
  refresh_token: z.string(),
  /**
   * Public clients, and confidential ones with `client_secret_post`.
   */
  client_id: z.string().optional(),
  /**
   * Only with `client_secret_post`.
   */
  client_secret: z.string().optional(),
  /**
   * Optional; must equal the `resource` of the grant.
   */
  resource: z.url().optional(),
});

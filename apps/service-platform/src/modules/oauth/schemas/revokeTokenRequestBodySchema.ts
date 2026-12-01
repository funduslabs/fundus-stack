import { z } from "zod";

/**
 * Request body of `revokeToken` (POST /auth/oauth/revoke).
 */
export const revokeTokenRequestBodySchema = z.object({
  token: z.string(),
  token_type_hint: z.enum(["access_token", "refresh_token"]).optional(),
  /**
   * Public clients, and confidential ones with `client_secret_post`.
   */
  client_id: z.string().optional(),
  /**
   * Only with `client_secret_post`.
   */
  client_secret: z.string().optional(),
});

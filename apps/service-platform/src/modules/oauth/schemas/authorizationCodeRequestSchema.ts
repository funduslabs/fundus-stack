import { z } from "zod";

/**
 * The OpenAPI component `AuthorizationCodeRequest`.
 */
export const authorizationCodeRequestSchema = z.object({
  grant_type: z.literal("authorization_code"),
  code: z.string(),
  redirect_uri: z.url(),
  code_verifier: z.string().min(43).max(128),
  /**
   * Public clients, and confidential ones with `client_secret_post`.
   */
  client_id: z.string().optional(),
  /**
   * Only with `client_secret_post`.
   */
  client_secret: z.string().optional(),
  /**
   * Optional; must equal the `resource` of the authorization.
   */
  resource: z.url().optional(),
});

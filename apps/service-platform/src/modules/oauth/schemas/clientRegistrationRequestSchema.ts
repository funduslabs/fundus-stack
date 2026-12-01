import { z } from "zod";

/**
 * The OpenAPI component `ClientRegistrationRequest`.
 */
export const clientRegistrationRequestSchema = z.object({
  redirect_uris: z.array(z.url()).min(1).max(10),
  client_name: z.string().min(1).max(120),
  client_uri: z.url().optional(),
  /**
   * `https` only.
   */
  logo_uri: z.url().optional(),
  /**
   * @default ["authorization_code","refresh_token"]
   */
  grant_types: z.array(z.enum(["authorization_code", "refresh_token"])).optional(),
  /**
   * @default ["code"]
   */
  response_types: z.array(z.literal("code")).optional(),
  /**
   * @default "none"
   */
  token_endpoint_auth_method: z.enum(["none", "client_secret_basic", "client_secret_post"]).optional(),
  /**
   * Only `openid`, `profile`, `email`, `offline_access`; informational.
   */
  scope: z.string().optional(),
  software_id: z.string().max(255).optional(),
  software_version: z.string().max(64).optional(),
});

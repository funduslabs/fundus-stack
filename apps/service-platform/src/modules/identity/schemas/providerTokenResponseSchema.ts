import { z } from "zod";

/**
 * What the platform reads of the answer of an identity provider's token
 * endpoint to an authorization code (OpenID Connect Core 1.0 § 3.1.3.3).
 */
export const providerTokenResponseSchema = z.object({
  token_type: z.string(),
  id_token: z.string().min(1),
  access_token: z.string().optional(),
});

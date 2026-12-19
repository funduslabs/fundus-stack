import { z } from "zod";

/**
 * What the platform reads of the discovery document of an identity provider
 * (OpenID Connect Discovery 1.0, `/.well-known/openid-configuration`).
 */
export const openIdProviderMetadataSchema = z.object({
  issuer: z.string(),
  authorization_endpoint: z.string(),
  token_endpoint: z.string(),
  jwks_uri: z.string(),
  id_token_signing_alg_values_supported: z.array(z.string()).optional(),
  token_endpoint_auth_methods_supported: z.array(z.string()).optional(),
});

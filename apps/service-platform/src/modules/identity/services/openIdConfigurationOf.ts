import type { IOpenIdConfiguration } from "../interfaces/IOpenIdConfiguration.ts";
import { authorizationServerMetadataOf } from "../services/authorizationServerMetadataOf.ts";

/**
 * OpenID Connect Discovery of the host's tenant: the Authorization Server
 * Metadata plus the OpenID fields, so both documents agree by construction.
 *
 * @param issuer - The issuer of the host's tenant.
 * @returns The configuration.
 */
export function openIdConfigurationOf(issuer: string): IOpenIdConfiguration {
  const metadata = authorizationServerMetadataOf(issuer);
  return {
    ...metadata,
    userinfo_endpoint: metadata.userinfo_endpoint ?? `${metadata.issuer}api/platform/v1/auth/oauth/userinfo`,
    response_modes_supported: ["query"],
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["RS256"],
    claims_supported: [
      "iss",
      "sub",
      "aud",
      "exp",
      "iat",
      "auth_time",
      "nonce",
      "amr",
      "azp",
      "tenantId",
      "email",
      "email_verified",
      "name",
      "locale",
    ],
    prompt_values_supported: ["none", "login", "consent"],
  };
}

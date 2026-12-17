import type { OpenIdConfiguration } from "../interfaces/OpenIdConfiguration.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { authorizationServerMetadataOf } from "../services/authorizationServerMetadataOf.ts";

/**
 * OpenID Connect Discovery of the host's tenant: the Authorization Server
 * Metadata plus the OpenID fields, so both documents agree by construction.
 */
export function openIdConfigurationOf(context: RequestContext): OpenIdConfiguration {
  const metadata = authorizationServerMetadataOf(context);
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

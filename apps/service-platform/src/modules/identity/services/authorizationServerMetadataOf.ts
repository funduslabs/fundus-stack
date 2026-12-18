import type { AuthorizationServerMetadata } from "../../../interfaces/AuthorizationServerMetadata.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { clientAssertionAlgorithms } from "../../../constants/clientAssertionAlgorithms.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The Authorization Server Metadata (RFC 8414) of the host's tenant: its
 * issuer, the endpoints under `/api/platform/v1/auth/oauth/` and what they
 * support. Products find the JWKS through it (`jwks_uri`).
 */
export function authorizationServerMetadataOf(context: RequestContext): AuthorizationServerMetadata {
  const issuer = tenantIssuerOf(context, orThrowHttpError(requestTenantOf(context)));
  const endpoint = (name: string): string => `${issuer}api/platform/v1/auth/oauth/${name}`;
  return {
    issuer,
    authorization_endpoint: endpoint("authorize"),
    token_endpoint: endpoint("token"),
    jwks_uri: endpoint("jwks"),
    registration_endpoint: endpoint("register"),
    revocation_endpoint: endpoint("revoke"),
    userinfo_endpoint: endpoint("userinfo"),
    scopes_supported: ["openid", "profile", "email", "offline_access"],
    response_types_supported: ["code"],
    grant_types_supported: [
      "authorization_code",
      "refresh_token",
      "client_credentials",
      "urn:ietf:params:oauth:grant-type:token-exchange",
      "urn:ietf:params:oauth:grant-type:jwt-bearer",
    ],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_basic", "private_key_jwt"],
    token_endpoint_auth_signing_alg_values_supported: [...clientAssertionAlgorithms],
    revocation_endpoint_auth_methods_supported: ["none", "client_secret_basic", "private_key_jwt"],
    revocation_endpoint_auth_signing_alg_values_supported: [...clientAssertionAlgorithms],
    authorization_response_iss_parameter_supported: true,
  };
}

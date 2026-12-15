import { FundusError } from "@fundusstack/core";
import { authorizationServerMetadataSchema } from "./authorizationServerMetadataSchema.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { fetchMetadata } from "./fetchMetadata.ts";
import type { DiscoverOAuthTargetInput } from "./interfaces/DiscoverOAuthTargetInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthTarget } from "./interfaces/OAuthTarget.ts";
import { parseBearerChallenge } from "./parseBearerChallenge.ts";
import { protectedResourceMetadataSchema } from "./protectedResourceMetadataSchema.ts";
import { safeUrlOf } from "./safeUrlOf.ts";
import { wellKnownUrlsOf } from "./wellKnownUrlsOf.ts";

/**
 * Finds the authorization server of a protected resource: its Protected
 * Resource Metadata (RFC 9728) from the `401` challenge's
 * `resource_metadata` or the well-known URL, then the server's metadata
 * (RFC 8414, OpenID Connect Discovery as fallback). The metadata must name
 * exactly the resource and the issuer it was fetched for, and the server must
 * offer the authorization code flow with S256 PKCE; otherwise
 * `oauth_discovery_failed` or `oauth_target_unsupported`.
 */
export async function discoverOAuthTarget(
  context: OAuthContext,
  input: DiscoverOAuthTargetInput,
): Promise<OAuthTarget> {
  const resourceUrl = checkOAuthUrl(context, input.resource, "resource");
  const challenge = input.wwwAuthenticate === undefined ? {} : parseBearerChallenge(input.wwwAuthenticate);
  let issuer = input.issuer;
  let resource: string | undefined;
  let scopes = challenge.scopes;
  if (issuer === undefined) {
    const urls =
      challenge.resourceMetadata === undefined
        ? wellKnownUrlsOf(resourceUrl, "oauth-protected-resource", "resource")
        : [challenge.resourceMetadata];
    const parsed = protectedResourceMetadataSchema.safeParse(
      await fetchMetadata(context, urls, input.signal),
    );
    if (!parsed.success) throw discoveryFailed("The resource's metadata is malformed.", input.resource);
    if (parsed.data.resource !== input.resource) {
      throw discoveryFailed("The resource's metadata names another resource.", input.resource);
    }
    issuer = parsed.data.authorization_servers[0] as string;
    resource = parsed.data.resource;
    scopes ??= parsed.data.scopes_supported;
  }
  const issuerUrl = checkOAuthUrl(context, issuer, "issuer");
  if (issuerUrl.search !== "") throw discoveryFailed("The issuer must not hold a query.", issuer);
  const metadataUrls = [
    ...wellKnownUrlsOf(issuerUrl, "oauth-authorization-server", "issuer").slice(0, 1),
    ...wellKnownUrlsOf(issuerUrl, "openid-configuration", "issuer"),
  ];
  const parsed = authorizationServerMetadataSchema.safeParse(
    await fetchMetadata(context, metadataUrls, input.signal),
  );
  if (!parsed.success) throw discoveryFailed("The authorization server's metadata is malformed.", issuer);
  const metadata = parsed.data;
  if (metadata.issuer !== issuer)
    throw discoveryFailed("The authorization server names another issuer.", issuer);
  if (!(metadata.code_challenge_methods_supported ?? []).includes("S256")) {
    throw unsupported("The authorization server does not offer S256 PKCE.", issuer);
  }
  if (!(metadata.response_types_supported ?? ["code"]).includes("code")) {
    throw unsupported("The authorization server does not offer the authorization code flow.", issuer);
  }
  if (!(metadata.grant_types_supported ?? ["authorization_code"]).includes("authorization_code")) {
    throw unsupported("The authorization server does not offer the authorization code grant.", issuer);
  }
  const endpoint = (text: string, what: string): string => checkOAuthUrl(context, text, what).href;
  return {
    issuer,
    ...(resource === undefined ? {} : { resource }),
    authorizationEndpoint: endpoint(metadata.authorization_endpoint, "authorization endpoint"),
    tokenEndpoint: endpoint(metadata.token_endpoint, "token endpoint"),
    ...(metadata.registration_endpoint === undefined
      ? {}
      : { registrationEndpoint: endpoint(metadata.registration_endpoint, "registration endpoint") }),
    ...(metadata.revocation_endpoint === undefined
      ? {}
      : { revocationEndpoint: endpoint(metadata.revocation_endpoint, "revocation endpoint") }),
    ...(scopes === undefined || scopes.length === 0 ? {} : { scopes }),
    tokenEndpointAuthMethods: metadata.token_endpoint_auth_methods_supported ?? ["client_secret_basic"],
    ...(metadata.revocation_endpoint_auth_methods_supported === undefined
      ? {}
      : { revocationEndpointAuthMethods: metadata.revocation_endpoint_auth_methods_supported }),
    issParameterSupported: metadata.authorization_response_iss_parameter_supported === true,
  };
}

/** The error for metadata that cannot be trusted. */
function discoveryFailed(message: string, subject: string): FundusError {
  return new FundusError("oauth_discovery_failed", message, {
    status: 502,
    details: { subject: safeUrlOf(subject) },
  });
}

/** The error for a target that lacks what this client requires. */
function unsupported(message: string, issuer: string): FundusError {
  return new FundusError("oauth_target_unsupported", message, { status: 502, details: { issuer } });
}

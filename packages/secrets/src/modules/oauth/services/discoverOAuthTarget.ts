import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { z } from "zod";
import { authorizationServerMetadataSchema } from "../schemas/authorizationServerMetadataSchema.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { fetchMetadata } from "./fetchMetadata.ts";
import type { IDiscoverOAuthTargetArgs } from "../interfaces/IDiscoverOAuthTargetArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthTarget } from "../interfaces/IOAuthTarget.ts";
import { parseBearerChallenge } from "./parseBearerChallenge.ts";
import { protectedResourceMetadataSchema } from "../schemas/protectedResourceMetadataSchema.ts";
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
  context: IOAuthContext,
  input: IDiscoverOAuthTargetArgs,
): Promise<IResult<IOAuthTarget, IError>> {
  const resourceUrl = checkOAuthUrl(context, input.resource, "resource");
  if (!resourceUrl.isOk) return resourceUrl;
  const challenge = input.wwwAuthenticate === undefined ? {} : parseBearerChallenge(input.wwwAuthenticate);
  const found =
    input.issuer === undefined
      ? await issuerOfResource(context, input, resourceUrl.value, challenge.resourceMetadata)
      : ok({ issuer: input.issuer, resource: undefined, scopes: undefined });
  if (!found.isOk) return found;
  const { issuer, resource } = found.value;
  const scopes = challenge.scopes ?? found.value.scopes;
  const metadata = await serverMetadataOf(context, issuer, input.signal);
  if (!metadata.isOk) return metadata;
  const endpoints = endpointsOf(context, metadata.value);
  if (!endpoints.isOk) return endpoints;
  return ok({
    issuer,
    ...(resource === undefined ? {} : { resource }),
    ...endpoints.value,
    ...(scopes === undefined || scopes.length === 0 ? {} : { scopes }),
    tokenEndpointAuthMethods: metadata.value.token_endpoint_auth_methods_supported ?? ["client_secret_basic"],
    ...(metadata.value.revocation_endpoint_auth_methods_supported === undefined
      ? {}
      : { revocationEndpointAuthMethods: metadata.value.revocation_endpoint_auth_methods_supported }),
    isIssParameterSupported: metadata.value.authorization_response_iss_parameter_supported === true,
  });
}

/** The issuer, resource and scopes that a protected resource's metadata (RFC 9728) names. */
async function issuerOfResource(
  context: IOAuthContext,
  input: IDiscoverOAuthTargetArgs,
  resourceUrl: URL,
  resourceMetadata: string | undefined,
): Promise<
  IResult<{ issuer: string; resource: string | undefined; scopes: readonly string[] | undefined }, IError>
> {
  const urls =
    resourceMetadata === undefined
      ? wellKnownUrlsOf(resourceUrl, "oauth-protected-resource", "resource")
      : [resourceMetadata];
  const fetched = await fetchMetadata(context, urls, input.signal);
  if (!fetched.isOk) return fetched;
  const parsed = protectedResourceMetadataSchema.safeParse(fetched.value);
  if (!parsed.success) return discoveryFailed("The resource's metadata is malformed.", input.resource);
  if (parsed.data.resource !== input.resource) {
    return discoveryFailed("The resource's metadata names another resource.", input.resource);
  }
  return ok({
    issuer: parsed.data.authorization_servers[0] as string,
    resource: parsed.data.resource,
    scopes: parsed.data.scopes_supported,
  });
}

/** The metadata of an authorization server (RFC 8414, OpenID Connect Discovery as fallback), checked. */
async function serverMetadataOf(
  context: IOAuthContext,
  issuer: string,
  signal: AbortSignal | undefined,
): Promise<IResult<z.infer<typeof authorizationServerMetadataSchema>, IError>> {
  const issuerUrl = checkOAuthUrl(context, issuer, "issuer");
  if (!issuerUrl.isOk) return issuerUrl;
  if (issuerUrl.value.search !== "") return discoveryFailed("The issuer must not hold a query.", issuer);
  const metadataUrls = [
    ...wellKnownUrlsOf(issuerUrl.value, "oauth-authorization-server", "issuer").slice(0, 1),
    ...wellKnownUrlsOf(issuerUrl.value, "openid-configuration", "issuer"),
  ];
  const fetched = await fetchMetadata(context, metadataUrls, signal);
  if (!fetched.isOk) return fetched;
  const parsed = authorizationServerMetadataSchema.safeParse(fetched.value);
  if (!parsed.success) return discoveryFailed("The authorization server's metadata is malformed.", issuer);
  const metadata = parsed.data;
  if (metadata.issuer !== issuer)
    return discoveryFailed("The authorization server names another issuer.", issuer);
  if (!(metadata.code_challenge_methods_supported ?? []).includes("S256")) {
    return unsupported("The authorization server does not offer S256 PKCE.", issuer);
  }
  if (!(metadata.response_types_supported ?? ["code"]).includes("code")) {
    return unsupported("The authorization server does not offer the authorization code flow.", issuer);
  }
  if (!(metadata.grant_types_supported ?? ["authorization_code"]).includes("authorization_code")) {
    return unsupported("The authorization server does not offer the authorization code grant.", issuer);
  }
  return ok(metadata);
}

/** The endpoints of the metadata, each checked like every URL of the target. */
function endpointsOf(
  context: IOAuthContext,
  metadata: z.infer<typeof authorizationServerMetadataSchema>,
): IResult<
  Pick<
    IOAuthTarget,
    "authorizationEndpoint" | "tokenEndpoint" | "registrationEndpoint" | "revocationEndpoint"
  >,
  IError
> {
  const authorization = checkOAuthUrl(context, metadata.authorization_endpoint, "authorization endpoint");
  if (!authorization.isOk) return authorization;
  const token = checkOAuthUrl(context, metadata.token_endpoint, "token endpoint");
  if (!token.isOk) return token;
  const registration =
    metadata.registration_endpoint === undefined
      ? undefined
      : checkOAuthUrl(context, metadata.registration_endpoint, "registration endpoint");
  if (registration !== undefined && !registration.isOk) return registration;
  const revocation =
    metadata.revocation_endpoint === undefined
      ? undefined
      : checkOAuthUrl(context, metadata.revocation_endpoint, "revocation endpoint");
  if (revocation !== undefined && !revocation.isOk) return revocation;
  return ok({
    authorizationEndpoint: authorization.value.href,
    tokenEndpoint: token.value.href,
    ...(registration === undefined ? {} : { registrationEndpoint: registration.value.href }),
    ...(revocation === undefined ? {} : { revocationEndpoint: revocation.value.href }),
  });
}

/** The error for metadata that cannot be trusted. */
function discoveryFailed(detail: string, subject: string): IResult<never, IError<"oauth_discovery_failed">> {
  return err({ code: "oauth_discovery_failed", detail, cause: { subject: safeUrlOf(subject) } });
}

/** The error for a target that lacks what this client requires. */
function unsupported(detail: string, issuer: string): IResult<never, IError<"oauth_target_unsupported">> {
  return err({ code: "oauth_target_unsupported", detail, cause: { issuer } });
}

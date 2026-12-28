import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { z } from "zod";
import { authorizationServerMetadataSchema } from "../schemas/authorizationServerMetadataSchema.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { fetchMetadata } from "./fetchMetadata.ts";
import type { IDiscoverOAuthTargetArgs } from "../interfaces/IDiscoverOAuthTargetArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthTarget } from "../interfaces/IOAuthTarget.ts";
import type { IResourceIssuer } from "../interfaces/IResourceIssuer.ts";
import { parseBearerChallenge } from "./parseBearerChallenge.ts";
import { protectedResourceMetadataSchema } from "../schemas/protectedResourceMetadataSchema.ts";
import { safeUrlOf } from "./safeUrlOf.ts";
import { scopesForIssuerOf } from "./scopesForIssuerOf.ts";
import { wellKnownUrlsOf } from "./wellKnownUrlsOf.ts";

/**
 * Finds the authorization server of a protected resource: its Protected
 * Resource Metadata (RFC 9728) from the `401` challenge's
 * `resource_metadata` or the well-known URL, then the server's metadata
 * (RFC 8414, OpenID Connect Discovery as fallback). The metadata must name
 * exactly the resource and the issuer it was fetched for, and the server must
 * offer the authorization code flow with S256 PKCE; otherwise
 * `oauth_discovery_failed` or `oauth_target_unsupported`. With a configured
 * issuer, the resource's metadata only supplies its scopes, and discovery
 * goes on without them when it cannot be read.
 *
 * @param context - The client's configuration with the URL policy and the way out.
 * @param input - The resource URL, the `WWW-Authenticate` header of its `401` answer if any, and an abort signal.
 * @returns The target with its issuer and endpoints, or the error of the discovery.
 */
export async function discoverOAuthTarget(
  context: IOAuthContext,
  input: IDiscoverOAuthTargetArgs,
): Promise<IResult<IOAuthTarget, IError>> {
  const found = await resourceIssuerOf(context, input);
  if (!found.isOk) return found;
  const metadata = await serverMetadataOf(context, found.value.issuer, input.signal);
  if (!metadata.isOk) return metadata;
  const endpoints = endpointsOf(context, metadata.value);
  if (!endpoints.isOk) return endpoints;
  const { issuer, resource, scopes } = found.value;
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

/**
 * The issuer the caller names, or else the one of the resource's metadata
 * from the challenge's `resource_metadata` or the well-known URL. The scopes
 * are the challenge's, else those of the resource's metadata; for a
 * configured issuer only if that metadata names it.
 */
async function resourceIssuerOf(
  context: IOAuthContext,
  input: IDiscoverOAuthTargetArgs,
): Promise<IResult<IResourceIssuer, IError>> {
  const resourceUrl = checkOAuthUrl(context, input.resource, "resource");
  if (!resourceUrl.isOk) return resourceUrl;
  const challenge = input.wwwAuthenticate === undefined ? {} : parseBearerChallenge(input.wwwAuthenticate);
  const urls =
    challenge.resourceMetadata === undefined
      ? wellKnownUrlsOf(resourceUrl.value, "oauth-protected-resource", "resource")
      : [challenge.resourceMetadata];
  if (input.issuer !== undefined) {
    const scopes =
      challenge.scopes === undefined ? await scopesForIssuerOf(context, input, urls) : ok(challenge.scopes);
    return scopes.isOk ? ok({ issuer: input.issuer, resource: undefined, scopes: scopes.value }) : scopes;
  }
  const found = await issuerOfResource(context, input, urls);
  if (!found.isOk) return found;
  return ok({ ...found.value, scopes: challenge.scopes ?? found.value.scopes });
}

/** The issuer, resource and scopes that a protected resource's metadata (RFC 9728) names. */
async function issuerOfResource(
  context: IOAuthContext,
  input: IDiscoverOAuthTargetArgs,
  urls: readonly string[],
): Promise<IResult<IResourceIssuer, IError>> {
  const fetched = await fetchMetadata(context, urls, input.signal);
  if (!fetched.isOk) return fetched;
  const parsed = protectedResourceMetadataSchema.safeParse(fetched.value);
  const issuer = parsed.data?.authorization_servers[0];
  if (!parsed.success || issuer === undefined) {
    return discoveryFailed("The resource's metadata is malformed.", input.resource);
  }
  if (parsed.data.resource !== input.resource) {
    return discoveryFailed("The resource's metadata names another resource.", input.resource);
  }
  return ok({ issuer, resource: parsed.data.resource, scopes: parsed.data.scopes_supported });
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
  const missing = missingCapabilityOf(metadata);
  return missing === undefined
    ? ok(metadata)
    : unsupported(`The authorization server does not offer ${missing}.`, issuer);
}

/** What of the code flow with S256 PKCE the server does not offer, or `undefined`. */
function missingCapabilityOf(
  metadata: z.infer<typeof authorizationServerMetadataSchema>,
): string | undefined {
  if (!(metadata.code_challenge_methods_supported ?? []).includes("S256")) return "S256 PKCE";
  if (!(metadata.response_types_supported ?? ["code"]).includes("code")) return "the authorization code flow";
  if (!(metadata.grant_types_supported ?? ["authorization_code"]).includes("authorization_code")) {
    return "the authorization code grant";
  }
  return undefined;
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
  const registration = optionalEndpointOf(context, metadata.registration_endpoint, "registration endpoint");
  if (!registration.isOk) return registration;
  const revocation = optionalEndpointOf(context, metadata.revocation_endpoint, "revocation endpoint");
  if (!revocation.isOk) return revocation;
  return ok({
    authorizationEndpoint: authorization.value.href,
    tokenEndpoint: token.value.href,
    ...(registration.value === undefined ? {} : { registrationEndpoint: registration.value }),
    ...(revocation.value === undefined ? {} : { revocationEndpoint: revocation.value }),
  });
}

/** The checked URL of an endpoint the metadata may leave out. */
function optionalEndpointOf(
  context: IOAuthContext,
  text: string | undefined,
  what: string,
): IResult<string | undefined, IError> {
  if (text === undefined) return ok(undefined);
  const url = checkOAuthUrl(context, text, what);
  return url.isOk ? ok(url.value.href) : url;
}

/** The error for metadata that cannot be trusted. */
function discoveryFailed(detail: string, subject: string): IResult<never, IError<"oauth_discovery_failed">> {
  return err({ code: "oauth_discovery_failed", detail, cause: { subject: safeUrlOf(subject) } });
}

/** The error for a target that lacks what this client requires. */
function unsupported(detail: string, issuer: string): IResult<never, IError<"oauth_target_unsupported">> {
  return err({ code: "oauth_target_unsupported", detail, cause: { issuer } });
}

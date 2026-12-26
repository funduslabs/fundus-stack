import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { accessTokenOf } from "./accessTokenOf.ts";
import { completeAuthorization } from "./completeAuthorization.ts";
import { discoverOAuthTarget } from "./discoverOAuthTarget.ts";
import { encryptClientSecret } from "./encryptClientSecret.ts";
import type { IOAuthConnectionClient } from "../interfaces/IOAuthConnectionClient.ts";
import type { IOAuthConnectionClientConfig } from "../interfaces/IOAuthConnectionClientConfig.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import { readAuthorizationState } from "./readAuthorizationState.ts";
import { reEncryptClientSecret } from "./reEncryptClientSecret.ts";
import { reEncryptGrant } from "./reEncryptGrant.ts";
import { refreshGrant } from "./refreshGrant.ts";
import { registerClient } from "./registerClient.ts";
import { revokeGrant } from "./revokeGrant.ts";
import { startAuthorization } from "./startAuthorization.ts";

/** Default timeout of a request to a target: 10 seconds. */
const DEFAULT_TIMEOUT = 10_000;

/** Default time a person has to authorize: 10 minutes. */
const DEFAULT_AUTHORIZATION_TTL = 600_000;

/**
 * An OAuth client that connects people to target systems, such as a
 * vendor's MCP server: discovery, client registration, the authorization
 * code flow with PKCE, refresh with rotation and revocation. Tokens come
 * back encrypted with the key ring and bound to the person and the
 * product's connection row; the product stores them. With envelope
 * encryption, make one client per tenant with the tenant's data key.
 *
 * ```ts
 * const keyRing = await dataKeys.keyRingOf(tenantId);
 * const wayOut = createWayOutFetch({ wayOutUrl, token: () => gatewayTokenOf(tenantId) });
 * const oauth = createOAuthConnectionClient({ keyRing, secretResolver, wayOut, isAllowedUrl: (url) => allowedHosts.has(url.host) });
 * const target = await oauth.discoverOAuthTarget({ resource: "https://mcp.vendor.example/mcp", wwwAuthenticate });
 * const { url } = oauth.startAuthorization({ target, client, owner, redirectUri, context: connectionId });
 * ```
 *
 * @param config - The key ring, secret resolver, way out and URL policy, with optional timeouts.
 * @returns The client, or `invalid_config` for an unusable configuration.
 */
export function createOAuthConnectionClient(
  config: IOAuthConnectionClientConfig,
): IResult<IOAuthConnectionClient, IError<"invalid_config">> {
  const timeout = config.timeout ?? DEFAULT_TIMEOUT;
  const authorizationTtl = config.authorizationTtl ?? DEFAULT_AUTHORIZATION_TTL;
  if (!(timeout > 0) || !(authorizationTtl > 0)) {
    return err({ code: "invalid_config", detail: "timeout and authorizationTtl must be positive." });
  }
  const context: IOAuthContext = {
    keyRing: config.keyRing,
    previousKeyRings: config.previousKeyRings ?? [],
    ...(config.secretResolver === undefined ? {} : { secretResolver: config.secretResolver }),
    wayOut: config.wayOut,
    timeout,
    authorizationTtl,
    isAllowedUrl: config.isAllowedUrl,
    isLoopbackAllowed: config.isLoopbackAllowed === true,
  };
  return ok({
    discoverOAuthTarget: (input) => discoverOAuthTarget(context, input),
    registerClient: (input) => registerClient(context, input),
    startAuthorization: (input) => startAuthorization(context, input),
    readAuthorizationState: (input) => readAuthorizationState(context, input),
    completeAuthorization: (input) => completeAuthorization(context, input),
    refreshGrant: (input) => refreshGrant(context, input),
    revokeGrant: (input) => revokeGrant(context, input),
    accessTokenOf: (input) => accessTokenOf(context, input),
    encryptClientSecret: (input) => encryptClientSecret(context, input),
    reEncryptGrant: (input) => reEncryptGrant(context, input),
    reEncryptClientSecret: (input) => reEncryptClientSecret(context, input),
  });
}

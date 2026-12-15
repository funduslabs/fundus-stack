import { FundusError } from "@fundusstack/core";
import { accessTokenOf } from "./accessTokenOf.ts";
import { completeAuthorization } from "./completeAuthorization.ts";
import { discoverOAuthTarget } from "./discoverOAuthTarget.ts";
import type { OAuthConnectionClient } from "./interfaces/OAuthConnectionClient.ts";
import type { OAuthConnectionClientConfig } from "./interfaces/OAuthConnectionClientConfig.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import { readAuthorizationState } from "./readAuthorizationState.ts";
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
 * product's connection row; the product stores them.
 *
 * ```ts
 * const oauth = createOAuthConnectionClient({ keyRing, secretResolver, isAllowedUrl: (url) => allowedHosts.has(url.host) });
 * const target = await oauth.discoverOAuthTarget({ resource: "https://mcp.vendor.example/mcp", wwwAuthenticate });
 * const { url } = oauth.startAuthorization({ target, client, owner, redirectUri, context: connectionId });
 * ```
 */
export function createOAuthConnectionClient(config: OAuthConnectionClientConfig): OAuthConnectionClient {
  const timeout = config.timeout ?? DEFAULT_TIMEOUT;
  const authorizationTtl = config.authorizationTtl ?? DEFAULT_AUTHORIZATION_TTL;
  if (!(timeout > 0) || !(authorizationTtl > 0)) {
    throw new FundusError("invalid_config", "timeout and authorizationTtl must be positive.");
  }
  const context: OAuthContext = {
    keyRing: config.keyRing,
    ...(config.secretResolver === undefined ? {} : { secretResolver: config.secretResolver }),
    timeout,
    authorizationTtl,
    isAllowedUrl: config.isAllowedUrl,
    allowLoopback: config.allowLoopback === true,
  };
  return {
    discoverOAuthTarget: (input) => discoverOAuthTarget(context, input),
    registerClient: (input) => registerClient(context, input),
    startAuthorization: (input) => startAuthorization(context, input),
    readAuthorizationState: (input) => readAuthorizationState(context, input),
    completeAuthorization: (input) => completeAuthorization(context, input),
    refreshGrant: (input) => refreshGrant(context, input),
    revokeGrant: (input) => revokeGrant(context, input),
    accessTokenOf: (input) => accessTokenOf(context, input),
  };
}

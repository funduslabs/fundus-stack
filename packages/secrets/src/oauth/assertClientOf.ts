import { FundusError } from "@funduslabs/core";
import type { OAuthClientCredentials } from "./interfaces/OAuthClientCredentials.ts";
import type { OAuthTarget } from "./interfaces/OAuthTarget.ts";

/**
 * Refuses a client used with a target of another issuer, before its
 * secret is resolved or sent: a target whose metadata changed must not
 * receive another server's client secret.
 */
export function assertClientOf(target: OAuthTarget, client: OAuthClientCredentials): void {
  if (client.issuer !== target.issuer) {
    throw new FundusError("oauth_client_invalid", "The OAuth client is registered at another issuer.", {
      status: 502,
      details: { issuer: target.issuer, clientIssuer: client.issuer },
    });
  }
}

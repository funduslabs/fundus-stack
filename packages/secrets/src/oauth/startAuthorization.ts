import { createHash, randomBytes } from "node:crypto";
import { FundusError } from "@funduslabs/core";
import { encryptSecret } from "../encryptSecret.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import type { AuthorizationRequest } from "./interfaces/AuthorizationRequest.ts";
import type { AuthorizationStatePayload } from "./interfaces/AuthorizationStatePayload.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { StartAuthorizationInput } from "./interfaces/StartAuthorizationInput.ts";
import { stateAssociatedDataOf } from "./stateAssociatedDataOf.ts";

/**
 * The authorization URL for a person (RFC 6749 §4.1 with PKCE S256, RFC
 * 7636, and the resource indicator, RFC 8707). Nothing is stored: the
 * `state` is the encrypted PKCE verifier, issuer, client, redirect URI and
 * expiry, bound to the person's tenant and principal, so it completes
 * only in their session and only before `authorizationTtl` ends.
 */
export function startAuthorization(
  context: OAuthContext,
  input: StartAuthorizationInput,
): AuthorizationRequest {
  const { target, client } = input;
  const url = checkOAuthUrl(context, target.authorizationEndpoint, "authorization endpoint");
  const redirectUri = input.redirectUri;
  if (!URL.canParse(redirectUri)) {
    throw new FundusError("invalid_config", "The redirect URI is not a URL.");
  }
  const verifier = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + context.authorizationTtl);
  const payload: AuthorizationStatePayload = {
    iss: target.issuer,
    cid: client.clientId,
    ru: redirectUri,
    res: target.resource,
    cv: verifier,
    exp: expiresAt.getTime(),
    ctx: input.context,
  };
  const state = encryptSecret({
    keyRing: context.keyRing,
    plaintext: JSON.stringify(payload),
    associatedData: stateAssociatedDataOf(input.owner),
  });
  const scopes = input.scopes ?? target.scopes;
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", client.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("state", state);
  if (scopes !== undefined && scopes.length > 0) url.searchParams.set("scope", scopes.join(" "));
  if (target.resource !== undefined) url.searchParams.set("resource", target.resource);
  return { url: url.href, state, expiresAt };
}

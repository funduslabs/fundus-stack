import { createHash, randomBytes } from "node:crypto";
import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { assertClientOf } from "./assertClientOf.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import type { AuthorizationRequest } from "../interfaces/AuthorizationRequest.ts";
import type { AuthorizationStatePayload } from "../interfaces/AuthorizationStatePayload.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import type { StartAuthorizationInput } from "../interfaces/StartAuthorizationInput.ts";
import { stateAssociatedDataOf } from "./stateAssociatedDataOf.ts";

/**
 * The authorization URL for a person (RFC 6749 §4.1 with PKCE S256, RFC
 * 7636, and the resource indicator, RFC 8707). Nothing is stored: the
 * `state` is the encrypted id, PKCE verifier, issuer, client, redirect URI,
 * token endpoint, whether `iss` is required, and expiry, bound to the person's tenant, principal and browser
 * session, so it completes only in that session and only before
 * `authorizationTtl` ends; `completeAuthorization` makes it single use.
 */
export function startAuthorization(
  context: OAuthContext,
  input: StartAuthorizationInput,
): IResult<AuthorizationRequest, IError> {
  const { target, client } = input;
  const checked = assertClientOf(target, client);
  if (!checked.isOk) return checked;
  const endpoint = checkOAuthUrl(context, target.authorizationEndpoint, "authorization endpoint");
  if (!endpoint.isOk) return endpoint;
  const url = endpoint.value;
  const redirect = URL.parse(input.redirectUri);
  if (redirect === null || redirect.search !== "" || redirect.hash !== "") {
    return err({
      code: "invalid_config",
      detail: "The redirect URI must be a URL without query or fragment.",
    });
  }
  const associatedData = stateAssociatedDataOf(input);
  if (!associatedData.isOk) return associatedData;
  const id = randomBytes(16).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + context.authorizationTtl);
  const payload: AuthorizationStatePayload = {
    id,
    iss: target.issuer,
    cid: client.clientId,
    ru: input.redirectUri,
    res: target.resource,
    te: target.tokenEndpoint,
    isr: target.issParameterSupported,
    cv: verifier,
    exp: expiresAt.getTime(),
    ctx: input.context,
  };
  const state = encryptSecret({
    keyRing: context.keyRing,
    plaintext: JSON.stringify(payload),
    associatedData: associatedData.value,
  });
  if (!state.isOk) return state;
  const scopes = input.scopes ?? target.scopes;
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", client.clientId);
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("state", state.value);
  if (scopes !== undefined && scopes.length > 0) url.searchParams.set("scope", scopes.join(" "));
  if (target.resource !== undefined) url.searchParams.set("resource", target.resource);
  return ok({ url: url.href, state: state.value, id, expiresAt });
}

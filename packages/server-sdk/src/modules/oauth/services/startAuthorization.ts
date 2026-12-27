import { createHash, randomBytes } from "node:crypto";
import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import { assertClientOf } from "./assertClientOf.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import type { IAuthorizationRequest } from "../interfaces/IAuthorizationRequest.ts";
import type { IAuthorizationStatePayload } from "../interfaces/IAuthorizationStatePayload.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IStartAuthorizationArgs } from "../interfaces/IStartAuthorizationArgs.ts";
import { stateAssociatedDataOf } from "./stateAssociatedDataOf.ts";

/**
 * The authorization URL for a person (RFC 6749 §4.1 with PKCE S256, RFC
 * 7636, and the resource indicator, RFC 8707). Nothing is stored: the
 * `state` is the encrypted id, PKCE verifier, issuer, client, redirect URI,
 * token endpoint, whether `iss` is required, and expiry, bound to the person's tenant, principal and browser
 * session, so it completes only in that session and only before
 * `authorizationTtl` ends; `completeAuthorization` makes it single use.
 *
 * @param context - The client's configuration with the key ring and `authorizationTtl`.
 * @param input - The target, client, owner, session binding, redirect URI and the product's context.
 * @returns The URL to send the person to with the `state` it carries, or the error of building it.
 */
export function startAuthorization(
  context: IOAuthContext,
  input: IStartAuthorizationArgs,
): IResult<IAuthorizationRequest, IError> {
  const { target, client } = input;
  const checked = assertClientOf(target, client);
  if (!checked.isOk) return checked;
  const endpoint = checkOAuthUrl(context, target.authorizationEndpoint, "authorization endpoint");
  if (!endpoint.isOk) return endpoint;
  const redirect = URL.parse(input.redirectUri);
  if (redirect === null || redirect.search !== "" || redirect.hash !== "") {
    return err({
      code: "invalid_config",
      detail: "The redirect URI must be a URL without query or fragment.",
    });
  }
  const associatedData = stateAssociatedDataOf(input);
  if (!associatedData.isOk) return associatedData;
  const payload = statePayloadOf(context, input);
  const state = encryptSecret({
    keyRing: context.keyRing,
    plaintext: JSON.stringify(payload),
    associatedData: associatedData.value,
  });
  if (!state.isOk) return state;
  const url = endpoint.value;
  for (const [name, value] of Object.entries(authorizationParametersOf(input, payload, state.value))) {
    url.searchParams.set(name, value);
  }
  return ok({ url: url.href, state: state.value, id: payload.id, expiresAt: new Date(payload.exp) });
}

/** What the state holds: a new id and PKCE verifier, the target, client and redirect URI, and the expiry. */
function statePayloadOf(context: IOAuthContext, input: IStartAuthorizationArgs): IAuthorizationStatePayload {
  const { target, client } = input;
  return {
    id: randomBytes(16).toString("base64url"),
    iss: target.issuer,
    cid: client.clientId,
    ru: input.redirectUri,
    res: target.resource,
    te: target.tokenEndpoint,
    isIssRequired: target.isIssParameterSupported,
    cv: randomBytes(32).toString("base64url"),
    exp: Date.now() + context.authorizationTtl,
    ctx: input.context,
  };
}

/** The query parameters of the authorization URL. */
function authorizationParametersOf(
  input: IStartAuthorizationArgs,
  payload: IAuthorizationStatePayload,
  state: string,
): Record<string, string> {
  const { target, client } = input;
  const scopes = input.scopes ?? target.scopes;
  return {
    response_type: "code",
    client_id: client.clientId,
    redirect_uri: input.redirectUri,
    code_challenge: createHash("sha256").update(payload.cv).digest("base64url"),
    code_challenge_method: "S256",
    state,
    ...(scopes !== undefined && scopes.length > 0 ? { scope: scopes.join(" ") } : {}),
    ...(target.resource === undefined ? {} : { resource: target.resource }),
  };
}

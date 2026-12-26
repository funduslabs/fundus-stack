import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { assertClientOf } from "./assertClientOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import { grantOf } from "./grantOf.ts";
import type { IAuthorizationCallback } from "../interfaces/IAuthorizationCallback.ts";
import type { IAuthorizationStatePayload } from "../interfaces/IAuthorizationStatePayload.ts";
import type { ICompleteAuthorizationArgs } from "../interfaces/ICompleteAuthorizationArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthGrant } from "../interfaces/IOAuthGrant.ts";
import { oauthErrorCodeOf } from "./oauthErrorCodeOf.ts";
import { openAuthorizationState } from "./openAuthorizationState.ts";
import { requestTokens } from "./requestTokens.ts";

/**
 * Completes an authorization. Before the code is exchanged with the PKCE
 * verifier: the callback must carry `state` and exactly one of `code` and
 * `error`, each once; the `state` must belong to the person and session,
 * the target (issuer, resource, token endpoint) and client; the callback
 * must have arrived at the redirect URI it started with (against mix-up,
 * RFC 9700 §4.4.2); `iss` (RFC 9207) must name the issuer, and is required
 * when the server announced it at the start or now; and `consumeState`
 * must accept the id, so a state works once. An `error` in the callback
 * is `oauth_authorization_denied`.
 *
 * @param context - The client's configuration.
 * @param input - The callback parameters, the target, client, owner, session and the connection row to bind the tokens to.
 * @returns The grant with encrypted tokens, or the error of a failed check, a denied authorization or the token request.
 */
export async function completeAuthorization(
  context: IOAuthContext,
  input: ICompleteAuthorizationArgs,
): Promise<IResult<IOAuthGrant, IError>> {
  const { target, client, owner } = input;
  const checked = assertClientOf(target, client);
  if (!checked.isOk) return checked;
  const bound = grantAssociatedDataOf({
    owner,
    issuer: target.issuer,
    clientId: client.clientId,
    associatedData: input.associatedData,
    use: "oauth_access_token",
  });
  if (!bound.isOk) return bound;
  const callback = callbackOf(input.parameters);
  if (!callback.isOk) return callback;
  const started = await consumedStateOf(context, input, callback.value);
  if (!started.isOk) return started;
  if (callback.value.error !== undefined) return denied(target.issuer, callback.value.error);
  const tokens = await requestTokens(context, {
    target,
    client,
    tenantId: owner.tenantId,
    parameters: codeGrantOf(callback.value, started.value),
    signal: input.signal,
  });
  if (!tokens.isOk) return tokens;
  return grantOf(context, {
    tokens: tokens.value,
    issuer: target.issuer,
    clientId: client.clientId,
    owner,
    associatedData: input.associatedData,
  });
}

/**
 * The state the authorization started with, once it is checked against the
 * callback and consumed.
 */
async function consumedStateOf(
  context: IOAuthContext,
  input: ICompleteAuthorizationArgs,
  callback: IAuthorizationCallback,
): Promise<IResult<IAuthorizationStatePayload, IError>> {
  const payload = openAuthorizationState(context, {
    state: callback.state,
    owner: input.owner,
    sessionBinding: input.sessionBinding,
  });
  if (!payload.isOk) return payload;
  const started = payload.value;
  const { target, client } = input;
  if (
    started.iss !== target.issuer ||
    started.cid !== client.clientId ||
    started.res !== target.resource ||
    started.te !== target.tokenEndpoint
  ) {
    return err({
      code: "oauth_state_invalid",
      detail: "The authorization was started for another target or client.",
    });
  }
  if (input.redirectUri !== started.ru)
    return callbackInvalid("The callback arrived at another redirect URI.");
  if (!isIssuerAccepted(input, started, callback.iss))
    return callbackInvalid("The callback names another issuer.");
  if (!(await input.consumeState(started.id, new Date(started.exp)))) {
    return err({ code: "oauth_state_invalid", detail: "The authorization was already completed." });
  }
  return ok(started);
}

/**
 * Whether `iss` names the issuer; without `iss`, whether the server
 * announced it neither at the start nor now.
 */
function isIssuerAccepted(
  input: ICompleteAuthorizationArgs,
  started: IAuthorizationStatePayload,
  iss: string | undefined,
): boolean {
  if (iss !== undefined) return iss === input.target.issuer;
  return !started.isIssRequired && !input.target.isIssParameterSupported;
}

/** The token request parameters that exchange the code with the PKCE verifier. */
function codeGrantOf(
  callback: IAuthorizationCallback,
  started: IAuthorizationStatePayload,
): Readonly<Record<string, string>> {
  return {
    grant_type: "authorization_code",
    code: callback.code ?? "",
    redirect_uri: started.ru,
    code_verifier: started.cv,
  };
}

/** The error for a callback that carries an error. */
function denied(issuer: string, error: string): IResult<never, IError<"oauth_authorization_denied">> {
  const known = oauthErrorCodeOf({ error });
  return err({
    code: "oauth_authorization_denied",
    detail: "The authorization was not granted.",
    cause: { issuer, ...(known === undefined ? {} : { error: known }) },
  });
}

/** The parameters of a callback: a state, and either a code or an error. */
function callbackOf(
  parameters: Readonly<Record<string, unknown>>,
): IResult<IAuthorizationCallback, IError<"oauth_callback_invalid">> {
  const state = parameterOf(parameters, "state");
  if (!state.isOk) return state;
  const code = parameterOf(parameters, "code");
  if (!code.isOk) return code;
  const error = parameterOf(parameters, "error");
  if (!error.isOk) return error;
  const iss = parameterOf(parameters, "iss");
  if (!iss.isOk) return iss;
  if (state.value === undefined) return callbackInvalid("The callback carries no state.");
  if ((code.value === undefined) === (error.value === undefined) || code.value === "") {
    return callbackInvalid("The callback must carry either a code or an error.");
  }
  return ok({ state: state.value, code: code.value, error: error.value, iss: iss.value });
}

/**
 * A callback parameter given once as text; `undefined` when absent. A
 * parameter given several times or not as text is `oauth_callback_invalid`.
 */
function parameterOf(
  parameters: Readonly<Record<string, unknown>>,
  name: string,
): IResult<string | undefined, IError<"oauth_callback_invalid">> {
  const value = parameters[name];
  if (value === undefined || typeof value === "string") return ok(value);
  return callbackInvalid(`The callback parameter "${name}" must be given once.`);
}

/** The error for a callback that is not a valid authorization response. */
function callbackInvalid(detail: string): IResult<never, IError<"oauth_callback_invalid">> {
  return err({ code: "oauth_callback_invalid", detail });
}

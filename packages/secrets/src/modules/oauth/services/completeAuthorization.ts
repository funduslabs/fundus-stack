import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { assertClientOf } from "./assertClientOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import { grantOf } from "./grantOf.ts";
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
 */
export async function completeAuthorization(
  context: IOAuthContext,
  input: ICompleteAuthorizationArgs,
): Promise<IResult<IOAuthGrant, IError>> {
  const { target, client, owner } = input;
  const issuer = target.issuer;
  const checked = assertClientOf(target, client);
  if (!checked.isOk) return checked;
  const bound = grantAssociatedDataOf({
    owner,
    issuer,
    clientId: client.clientId,
    associatedData: input.associatedData,
    use: "oauth_access_token",
  });
  if (!bound.isOk) return bound;
  const callback = callbackOf(input.parameters);
  if (!callback.isOk) return callback;
  const { state, code, error, iss } = callback.value;
  const payload = openAuthorizationState(context, { state, owner, sessionBinding: input.sessionBinding });
  if (!payload.isOk) return payload;
  const started = payload.value;
  if (
    started.iss !== issuer ||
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
  const isIssRequired = started.isIssRequired || target.isIssParameterSupported;
  if ((iss === undefined && isIssRequired) || (iss !== undefined && iss !== issuer)) {
    return callbackInvalid("The callback names another issuer.");
  }
  if (!(await input.consumeState(started.id, new Date(started.exp)))) {
    return err({ code: "oauth_state_invalid", detail: "The authorization was already completed." });
  }
  if (error !== undefined) {
    const known = oauthErrorCodeOf({ error });
    return err({
      code: "oauth_authorization_denied",
      detail: "The authorization was not granted.",
      cause: { issuer, ...(known === undefined ? {} : { error: known }) },
    });
  }
  const tokens = await requestTokens(context, {
    target,
    client,
    tenantId: owner.tenantId,
    parameters: {
      grant_type: "authorization_code",
      code: code ?? "",
      redirect_uri: started.ru,
      code_verifier: started.cv,
    },
    signal: input.signal,
  });
  if (!tokens.isOk) return tokens;
  return grantOf(context, {
    tokens: tokens.value,
    issuer,
    clientId: client.clientId,
    owner,
    associatedData: input.associatedData,
  });
}

/** The parameters of a callback: a state, and either a code or an error. */
function callbackOf(
  parameters: Readonly<Record<string, unknown>>,
): IResult<
  { state: string; code: string | undefined; error: string | undefined; iss: string | undefined },
  IError<"oauth_callback_invalid">
> {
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

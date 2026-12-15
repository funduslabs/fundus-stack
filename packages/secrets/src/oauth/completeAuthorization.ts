import { FundusError } from "@fundusstack/core";
import { assertClientOf } from "./assertClientOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import { grantOf } from "./grantOf.ts";
import type { CompleteAuthorizationInput } from "./interfaces/CompleteAuthorizationInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthGrant } from "./interfaces/OAuthGrant.ts";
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
  context: OAuthContext,
  input: CompleteAuthorizationInput,
): Promise<OAuthGrant> {
  const { target, client, owner } = input;
  const issuer = target.issuer;
  assertClientOf(target, client);
  grantAssociatedDataOf({
    owner,
    issuer,
    clientId: client.clientId,
    associatedData: input.associatedData,
    use: "oauth_access_token",
  });
  const state = parameterOf(input.parameters, "state");
  const code = parameterOf(input.parameters, "code");
  const error = parameterOf(input.parameters, "error");
  const iss = parameterOf(input.parameters, "iss");
  if (state === undefined) throw callbackInvalid("The callback carries no state.");
  if ((code === undefined) === (error === undefined) || code === "") {
    throw callbackInvalid("The callback must carry either a code or an error.");
  }
  const payload = openAuthorizationState(context, { state, owner, sessionBinding: input.sessionBinding });
  if (
    payload.iss !== issuer ||
    payload.cid !== client.clientId ||
    payload.res !== target.resource ||
    payload.te !== target.tokenEndpoint
  ) {
    throw new FundusError(
      "oauth_state_invalid",
      "The authorization was started for another target or client.",
      {
        status: 400,
      },
    );
  }
  if (input.redirectUri !== payload.ru)
    throw callbackInvalid("The callback arrived at another redirect URI.");
  const issRequired = payload.isr || target.issParameterSupported;
  if ((iss === undefined && issRequired) || (iss !== undefined && iss !== issuer)) {
    throw callbackInvalid("The callback names another issuer.");
  }
  if (!(await input.consumeState(payload.id, new Date(payload.exp)))) {
    throw new FundusError("oauth_state_invalid", "The authorization was already completed.", { status: 400 });
  }
  if (error !== undefined) {
    const known = oauthErrorCodeOf({ error });
    throw new FundusError("oauth_authorization_denied", "The authorization was not granted.", {
      status: 400,
      details: { issuer, ...(known === undefined ? {} : { error: known }) },
    });
  }
  const tokens = await requestTokens(context, {
    target,
    client,
    tenantId: owner.tenantId,
    parameters: {
      grant_type: "authorization_code",
      code: code as string,
      redirect_uri: payload.ru,
      code_verifier: payload.cv,
    },
    signal: input.signal,
  });
  return grantOf(context, {
    tokens,
    issuer,
    clientId: client.clientId,
    owner,
    associatedData: input.associatedData,
  });
}

/**
 * A callback parameter given once as text; `undefined` when absent. A
 * parameter given several times or not as text is `oauth_callback_invalid`.
 */
function parameterOf(parameters: Readonly<Record<string, unknown>>, name: string): string | undefined {
  const value = parameters[name];
  if (value === undefined || typeof value === "string") return value;
  throw callbackInvalid(`The callback parameter "${name}" must be given once.`);
}

/** The error for a callback that is not a valid authorization response. */
function callbackInvalid(message: string): FundusError {
  return new FundusError("oauth_callback_invalid", message, { status: 400 });
}

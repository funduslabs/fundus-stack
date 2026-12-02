import { FundusError } from "@funduslabs/core";
import { grantOf } from "./grantOf.ts";
import type { CompleteAuthorizationInput } from "./interfaces/CompleteAuthorizationInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthGrant } from "./interfaces/OAuthGrant.ts";
import { oauthErrorCodeOf } from "./oauthErrorCodeOf.ts";
import { openAuthorizationState } from "./openAuthorizationState.ts";
import { requestTokens } from "./requestTokens.ts";

/**
 * Completes an authorization: checks the `state` (person, expiry, target
 * and client), the `iss` of the response (RFC 9207, required when the
 * server announces it), then exchanges the code with the PKCE verifier.
 * An `error` in the callback is `oauth_authorization_denied`.
 */
export async function completeAuthorization(
  context: OAuthContext,
  input: CompleteAuthorizationInput,
): Promise<OAuthGrant> {
  const { target, client, owner } = input;
  const parameter = (name: string): string | undefined => {
    const value = input.parameters[name];
    return typeof value === "string" ? value : undefined;
  };
  const state = parameter("state");
  if (state === undefined) throw callbackInvalid("The callback carries no state.");
  const payload = openAuthorizationState(context, { state, owner });
  if (payload.iss !== target.issuer || payload.cid !== client.clientId || payload.res !== target.resource) {
    throw new FundusError(
      "oauth_state_invalid",
      "The authorization was started for another target or client.",
      {
        status: 400,
      },
    );
  }
  const iss = parameter("iss");
  if ((iss === undefined && target.issParameterSupported) || (iss !== undefined && iss !== target.issuer)) {
    throw callbackInvalid("The callback names another issuer.");
  }
  if (parameter("error") !== undefined) {
    const error = oauthErrorCodeOf(parameter("error"));
    throw new FundusError("oauth_authorization_denied", "The authorization was not granted.", {
      status: 400,
      details: { issuer: target.issuer, ...(error === undefined ? {} : { error }) },
    });
  }
  const code = parameter("code");
  if (code === undefined || code === "") throw callbackInvalid("The callback carries no code.");
  const tokens = await requestTokens(context, {
    target,
    client,
    tenantId: owner.tenantId,
    parameters: {
      grant_type: "authorization_code",
      code,
      redirect_uri: payload.ru,
      code_verifier: payload.cv,
    },
    signal: input.signal,
  });
  return grantOf(context, {
    tokens,
    issuer: target.issuer,
    clientId: client.clientId,
    owner,
    associatedData: input.associatedData,
  });
}

/** The error for a callback that is not a valid authorization response. */
function callbackInvalid(message: string): FundusError {
  return new FundusError("oauth_callback_invalid", message, { status: 400 });
}

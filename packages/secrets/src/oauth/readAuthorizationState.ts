import type { AuthorizationState } from "./interfaces/AuthorizationState.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { ReadAuthorizationStateInput } from "./interfaces/ReadAuthorizationStateInput.ts";
import { openAuthorizationState } from "./openAuthorizationState.ts";

/**
 * What a callback's `state` names (id, issuer, client, the product's
 * context), so the product can load the connection; see
 * `openAuthorizationState` for the checks.
 */
export function readAuthorizationState(
  context: OAuthContext,
  input: ReadAuthorizationStateInput,
): AuthorizationState {
  const payload = openAuthorizationState(context, input);
  return {
    id: payload.id,
    issuer: payload.iss,
    clientId: payload.cid,
    ...(payload.ctx === undefined ? {} : { context: payload.ctx }),
  };
}

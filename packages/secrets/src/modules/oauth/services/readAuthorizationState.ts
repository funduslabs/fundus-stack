import { type IError, type IResult, ok } from "@fundusstack/core";
import type { AuthorizationState } from "../interfaces/AuthorizationState.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import type { ReadAuthorizationStateInput } from "../interfaces/ReadAuthorizationStateInput.ts";
import { openAuthorizationState } from "./openAuthorizationState.ts";

/**
 * What a callback's `state` names (id, issuer, client, the product's
 * context), so the product can load the connection; see
 * `openAuthorizationState` for the checks.
 */
export function readAuthorizationState(
  context: OAuthContext,
  input: ReadAuthorizationStateInput,
): IResult<AuthorizationState, IError> {
  const payload = openAuthorizationState(context, input);
  if (!payload.isOk) return payload;
  return ok({
    id: payload.value.id,
    issuer: payload.value.iss,
    clientId: payload.value.cid,
    ...(payload.value.ctx === undefined ? {} : { context: payload.value.ctx }),
  });
}

import { type IError, type IResult, ok } from "@fundusstack/core";
import type { IAuthorizationState } from "../interfaces/IAuthorizationState.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IReadAuthorizationState } from "../interfaces/IReadAuthorizationState.ts";
import { openAuthorizationState } from "./openAuthorizationState.ts";

/**
 * What a callback's `state` names (id, issuer, client, the product's
 * context), so the product can load the connection; see
 * `openAuthorizationState` for the checks.
 */
export function readAuthorizationState(
  context: IOAuthContext,
  input: IReadAuthorizationState,
): IResult<IAuthorizationState, IError> {
  const payload = openAuthorizationState(context, input);
  if (!payload.isOk) return payload;
  return ok({
    id: payload.value.id,
    issuer: payload.value.iss,
    clientId: payload.value.cid,
    ...(payload.value.ctx === undefined ? {} : { context: payload.value.ctx }),
  });
}

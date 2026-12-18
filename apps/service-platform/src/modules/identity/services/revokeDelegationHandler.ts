import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RevokeDelegationRequest } from "../interfaces/RevokeDelegationRequest.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import { revokeDelegation } from "./revokeDelegation.ts";

/**
 * `DELETE /auth/delegations/{id}`: revokes one of the caller's delegations.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the delegation was not revoked.
 */
export async function revokeDelegationHandler(
  context: RequestContext,
  input: RevokeDelegationRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const revoked = await revokeDelegation(context, {
    userId: userId.value,
    delegationId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}

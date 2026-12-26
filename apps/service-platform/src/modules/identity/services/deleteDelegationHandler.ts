import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteDelegationRequest } from "../interfaces/IDeleteDelegationRequest.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import { deleteDelegation } from "./deleteDelegation.ts";

/**
 * `DELETE /auth/delegations/{id}`: revokes one of the caller's delegations.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the delegation was not revoked.
 */
export async function deleteDelegationHandler(
  context: IRequestContext,
  input: IDeleteDelegationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const revoked = await deleteDelegation(context, {
    userId: userId.value,
    delegationId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}

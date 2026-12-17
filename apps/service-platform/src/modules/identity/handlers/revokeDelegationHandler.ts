import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeDelegationRequest } from "../interfaces/RevokeDelegationRequest.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import { revokeDelegation } from "../services/revokeDelegation.ts";

/**
 * `DELETE /auth/delegations/{id}`: revokes one of the caller's delegations.
 */
export async function revokeDelegationHandler(
  context: RequestContext,
  input: RevokeDelegationRequest,
): Promise<OperationResult> {
  await revokeDelegation(context, {
    userId: ownUserIdOf(context),
    delegationId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}

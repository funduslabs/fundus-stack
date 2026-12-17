import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toDelegationResource } from "../mappers/toDelegationResource.ts";
import { readDelegation } from "../services/readDelegation.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetDelegationRequest } from "../interfaces/GetDelegationRequest.ts";

/**
 * `GET /auth/delegations/{id}`: one of the caller's delegations, with its `ETag`.
 */
export async function getDelegationHandler(
  context: RequestContext,
  input: GetDelegationRequest,
): Promise<OperationResult> {
  const found = await readDelegation(context, { userId: ownUserIdOf(context), delegationId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toDelegationResource(found),
    fieldsets: parseFieldsets(input.query),
  });
}

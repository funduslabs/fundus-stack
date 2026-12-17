import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateDelegationRequest } from "../interfaces/CreateDelegationRequest.ts";
import { toDelegationResource } from "../mappers/toDelegationResource.ts";
import { createDelegation } from "../services/createDelegation.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";

/**
 * `POST /auth/delegations`: lets a service act for the caller outside a request.
 */
export async function createDelegationHandler(
  context: RequestContext,
  input: CreateDelegationRequest,
): Promise<OperationResult> {
  const { attributes } = input.body.data;
  const delegation = await createDelegation(context, {
    userId: ownUserIdOf(context),
    service: attributes.service,
    receivers: attributes.receivers,
    expiresAt: new Date(attributes.expiresAt),
  });
  return createResourceResult({ status: 201, resource: toDelegationResource(delegation) });
}

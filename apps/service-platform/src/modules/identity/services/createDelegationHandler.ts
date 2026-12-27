import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateDelegationRequest } from "../interfaces/ICreateDelegationRequest.ts";
import { toDelegationResource } from "./toDelegationResource.ts";
import { createDelegation } from "./createDelegation.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";

/**
 * `POST /auth/delegations`: lets a service act for the caller outside a request.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the delegation was not created.
 */
export async function createDelegationHandler(
  context: IRequestContext,
  input: ICreateDelegationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const { attributes } = input.body.data;
  const delegation = await createDelegation(context, {
    userId: userId.value,
    service: attributes.service,
    receivers: attributes.receivers,
    expiresAt: new Date(attributes.expiresAt),
  });
  if (!delegation.isOk) return delegation;
  return ok(createResourceResult({ status: 201, resource: toDelegationResource(delegation.value) }));
}

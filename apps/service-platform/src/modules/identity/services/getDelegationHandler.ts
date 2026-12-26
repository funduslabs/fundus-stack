import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toDelegationResource } from "./toDelegationResource.ts";
import { readDelegation } from "./readDelegation.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetDelegationRequest } from "../interfaces/IGetDelegationRequest.ts";

/**
 * `GET /auth/delegations/{id}`: one of the caller's delegations, with its `ETag`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the delegation cannot be read.
 */
export async function getDelegationHandler(
  context: IRequestContext,
  input: IGetDelegationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const found = await readDelegation(context, { userId: userId.value, delegationId: input.path.id });
  if (!found.isOk) return found;
  return ok(
    createResourceResult({
      status: 200,
      resource: toDelegationResource(found.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}

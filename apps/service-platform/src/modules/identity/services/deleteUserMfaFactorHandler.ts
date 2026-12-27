import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteUserMfaFactor } from "./deleteUserMfaFactor.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteUserMfaFactorRequest } from "../interfaces/IDeleteUserMfaFactorRequest.ts";

/**
 * `DELETE /auth/mfa-factors/{id}`: removes one of the
 * caller's authenticator apps.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the app was not removed.
 */
export async function deleteUserMfaFactorHandler(
  context: IRequestContext,
  input: IDeleteUserMfaFactorRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const deleted = await deleteUserMfaFactor(context, {
    userId: userId.value,
    factorId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}

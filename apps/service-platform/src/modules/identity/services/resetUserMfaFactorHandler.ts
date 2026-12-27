import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserResource } from "../../../services/toUserResource.ts";
import { resetUserMfaFactor } from "./resetUserMfaFactor.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IResetUserMfaFactorRequest } from "../interfaces/IResetUserMfaFactorRequest.ts";

/**
 * `POST /organization/users/{userId}/mfa-factors/{id}/reset`: an admin resets a
 * user's authenticator app; answers the user.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the app was not reset.
 */
export async function resetUserMfaFactorHandler(
  context: IRequestContext,
  input: IResetUserMfaFactorRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await resetUserMfaFactor(context, { userId: input.path.userId, factorId: input.path.id });
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 200, resource: toUserResource(context, user.value) }));
}

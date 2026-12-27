import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toRecoveryCodeSetResource } from "./toRecoveryCodeSetResource.ts";
import { readUserRecoveryCodes } from "./readUserRecoveryCodes.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetUserMfaRecoveryCodesRequest } from "../interfaces/IGetUserMfaRecoveryCodesRequest.ts";

/**
 * `GET /auth/mfa-factors/{id}/recovery-codes`: how many recovery
 * codes of the app are left.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the codes cannot be counted.
 */
export async function getUserMfaRecoveryCodesHandler(
  context: IRequestContext,
  input: IGetUserMfaRecoveryCodesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const target = { userId: userId.value, factorId: input.path.id };
  const set = await readUserRecoveryCodes(context, target);
  if (!set.isOk) return set;
  return ok(
    createResourceResult({
      status: 200,
      resource: toRecoveryCodeSetResource(context, { ...target, set: set.value }),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}

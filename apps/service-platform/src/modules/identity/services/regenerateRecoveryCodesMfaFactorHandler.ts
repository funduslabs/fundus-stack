import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toRecoveryCodeSetResource } from "./toRecoveryCodeSetResource.ts";
import { regenerateUserRecoveryCodes } from "./regenerateUserRecoveryCodes.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRegenerateRecoveryCodesMfaFactorRequest } from "../interfaces/IRegenerateRecoveryCodesMfaFactorRequest.ts";

/**
 * `POST /auth/mfa-factors/{id}/regenerate-recovery-codes`: replaces the app's
 * recovery codes; the new ones are in `meta.credential`, once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the codes were not replaced.
 */
export async function regenerateRecoveryCodesMfaFactorHandler(
  context: IRequestContext,
  input: IRegenerateRecoveryCodesMfaFactorRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const target = { userId: userId.value, factorId: input.path.id };
  const regenerated = await regenerateUserRecoveryCodes(context, target);
  if (!regenerated.isOk) return regenerated;
  return ok({
    status: 201,
    document: createResourceDocument({
      resource: toRecoveryCodeSetResource(context, { ...target, set: regenerated.value.set }),
      meta: { credential: regenerated.value.recoveryCodes },
    }),
  });
}

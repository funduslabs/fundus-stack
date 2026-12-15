import { createResourceDocument, type OperationResult } from "@fundusstack/server";
import { toRecoveryCodeSetResource } from "../mappers/toRecoveryCodeSetResource.ts";
import { regenerateUserRecoveryCodes } from "../services/regenerateUserRecoveryCodes.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RegenerateUserMfaRecoveryCodesRequest } from "../interfaces/RegenerateUserMfaRecoveryCodesRequest.ts";

/**
 * `POST /auth/mfa-factors/{id}/codes`: replaces the app's
 * recovery codes; the new ones are in `meta.recoveryCodes`, once.
 */
export async function regenerateUserMfaRecoveryCodesHandler(
  context: RequestContext,
  input: RegenerateUserMfaRecoveryCodesRequest,
): Promise<OperationResult> {
  const target = { userId: ownUserIdOf(context), factorId: input.path.id };
  const regenerated = await regenerateUserRecoveryCodes(context, target);
  return {
    status: 201,
    document: createResourceDocument({
      resource: toRecoveryCodeSetResource(context, { ...target, set: regenerated.set }),
      meta: { recoveryCodes: regenerated.recoveryCodes },
    }),
  };
}

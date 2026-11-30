import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { toRecoveryCodeSetResource } from "../mappers/toRecoveryCodeSetResource.ts";
import { regenerateUserRecoveryCodes } from "../services/regenerateUserRecoveryCodes.ts";

/**
 * `POST /organization/users/{id}/mfa/{mfaId}/codes`: replaces the app's
 * recovery codes; the new ones are in `meta.recoveryCodes`, once.
 */
export const regenerateUserMfaRecoveryCodesHandler: OperationHandler<
  "regenerateUserMfaRecoveryCodes"
> = async (context, input) => {
  const target = { userId: input.path.id, factorId: input.path.mfaId };
  const regenerated = await regenerateUserRecoveryCodes(context, target);
  return {
    status: 201,
    document: createResourceDocument({
      resource: toRecoveryCodeSetResource(context, { ...target, set: regenerated.set }),
      meta: { recoveryCodes: regenerated.recoveryCodes },
    }),
  };
};

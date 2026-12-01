import { createResourceResult, parseFieldsets } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toRecoveryCodeSetResource } from "../mappers/toRecoveryCodeSetResource.ts";
import { readUserRecoveryCodes } from "../services/readUserRecoveryCodes.ts";

/**
 * `GET /organization/users/{id}/mfa/{mfaId}/codes`: how many recovery
 * codes of the app are left.
 */
export const getUserMfaRecoveryCodesHandler: OperationHandler<"getUserMfaRecoveryCodes"> = async (
  context,
  input,
) => {
  const target = { userId: input.path.id, factorId: input.path.mfaId };
  const set = await readUserRecoveryCodes(context, target);
  return createResourceResult({
    status: 200,
    resource: toRecoveryCodeSetResource(context, { ...target, set }),
    fieldsets: parseFieldsets(input.query),
  });
};

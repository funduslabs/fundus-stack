import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteUserMfaFactor } from "../services/deleteUserMfaFactor.ts";

/**
 * `DELETE /organization/users/{id}/mfa/{mfaId}`: removes one of the
 * caller's authenticator apps.
 */
export const deleteUserMfaFactorHandler: OperationHandler<"deleteUserMfaFactor"> = async (context, input) => {
  await deleteUserMfaFactor(context, { userId: input.path.id, factorId: input.path.mfaId });
  return { status: 204 };
};

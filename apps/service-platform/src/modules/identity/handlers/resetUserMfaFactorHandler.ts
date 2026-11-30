import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toUserResource } from "../../directory/index.ts";
import { resetUserMfaFactor } from "../services/resetUserMfaFactor.ts";

/**
 * `POST /organization/users/{id}/mfa/{mfaId}/reset`: an admin resets a
 * user's authenticator app; answers the user.
 */
export const resetUserMfaFactorHandler: OperationHandler<"resetUserMfaFactor"> = async (context, input) => {
  const user = await resetUserMfaFactor(context, { userId: input.path.id, factorId: input.path.mfaId });
  return createResourceResult({ status: 200, resource: toUserResource(context, user) });
};

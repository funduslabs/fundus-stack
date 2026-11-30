import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { verifyUserMfaFactor } from "../services/verifyUserMfaFactor.ts";

/**
 * `POST /organization/users/{id}/mfa/{mfaId}/verify`: activates a pending
 * authenticator app; its recovery codes are in `meta.recoveryCodes`, once.
 */
export const verifyUserMfaFactorHandler: OperationHandler<"verifyUserMfaFactor"> = async (context, input) => {
  const activated = await verifyUserMfaFactor(context, {
    userId: input.path.id,
    factorId: input.path.mfaId,
    code: input.body.data.attributes.code,
  });
  return createResourceResult({
    status: 200,
    resource: toMfaFactorResource(context, activated.factor),
    meta: { recoveryCodes: activated.recoveryCodes },
  });
};

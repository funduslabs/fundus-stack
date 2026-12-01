import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { verifyUserMfaFactor } from "../services/verifyUserMfaFactor.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { VerifyUserMfaFactorRequest } from "../interfaces/VerifyUserMfaFactorRequest.ts";

/**
 * `POST /organization/users/{id}/mfa/{mfaId}/verify`: activates a pending
 * authenticator app; its recovery codes are in `meta.recoveryCodes`, once.
 */
export async function verifyUserMfaFactorHandler(
  context: RequestContext,
  input: VerifyUserMfaFactorRequest,
): Promise<OperationResult> {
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
}

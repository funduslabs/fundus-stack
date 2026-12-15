import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { verifyUserMfaFactor } from "../services/verifyUserMfaFactor.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { VerifyUserMfaFactorRequest } from "../interfaces/VerifyUserMfaFactorRequest.ts";

/**
 * `POST /auth/mfa-factors/{id}/verify`: activates a pending
 * authenticator app; its recovery codes are in `meta.recoveryCodes`, once.
 */
export async function verifyUserMfaFactorHandler(
  context: RequestContext,
  input: VerifyUserMfaFactorRequest,
): Promise<OperationResult> {
  const activated = await verifyUserMfaFactor(context, {
    userId: ownUserIdOf(context),
    factorId: input.path.id,
    code: input.body.data.attributes.code,
  });
  return createResourceResult({
    status: 200,
    resource: toMfaFactorResource(context, activated.factor),
    meta: { recoveryCodes: activated.recoveryCodes },
  });
}

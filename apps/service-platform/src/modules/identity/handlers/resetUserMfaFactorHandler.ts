import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { resetUserMfaFactor } from "../services/resetUserMfaFactor.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ResetUserMfaFactorRequest } from "../interfaces/ResetUserMfaFactorRequest.ts";

/**
 * `POST /organization/users/{id}/mfa/{mfaId}/reset`: an admin resets a
 * user's authenticator app; answers the user.
 */
export async function resetUserMfaFactorHandler(
  context: RequestContext,
  input: ResetUserMfaFactorRequest,
): Promise<OperationResult> {
  const user = await resetUserMfaFactor(context, { userId: input.path.id, factorId: input.path.mfaId });
  return createResourceResult({ status: 200, resource: toUserResource(context, user) });
}

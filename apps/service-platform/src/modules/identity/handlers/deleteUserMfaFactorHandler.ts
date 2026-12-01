import type { OperationResult } from "@fundusstack/server";
import { deleteUserMfaFactor } from "../services/deleteUserMfaFactor.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteUserMfaFactorRequest } from "../interfaces/DeleteUserMfaFactorRequest.ts";

/**
 * `DELETE /organization/users/{id}/mfa/{mfaId}`: removes one of the
 * caller's authenticator apps.
 */
export async function deleteUserMfaFactorHandler(
  context: RequestContext,
  input: DeleteUserMfaFactorRequest,
): Promise<OperationResult> {
  await deleteUserMfaFactor(context, { userId: input.path.id, factorId: input.path.mfaId });
  return { status: 204 };
}

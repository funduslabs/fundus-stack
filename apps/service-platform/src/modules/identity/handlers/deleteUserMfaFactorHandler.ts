import type { OperationResult } from "@fundusstack/server";
import { deleteUserMfaFactor } from "../services/deleteUserMfaFactor.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteUserMfaFactorRequest } from "../interfaces/DeleteUserMfaFactorRequest.ts";

/**
 * `DELETE /auth/mfa-factors/{id}`: removes one of the
 * caller's authenticator apps.
 */
export async function deleteUserMfaFactorHandler(
  context: RequestContext,
  input: DeleteUserMfaFactorRequest,
): Promise<OperationResult> {
  await deleteUserMfaFactor(context, {
    userId: ownUserIdOf(context),
    factorId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}

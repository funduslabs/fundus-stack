import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toRecoveryCodeSetResource } from "../mappers/toRecoveryCodeSetResource.ts";
import { readUserRecoveryCodes } from "../services/readUserRecoveryCodes.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetUserMfaRecoveryCodesRequest } from "../interfaces/GetUserMfaRecoveryCodesRequest.ts";

/**
 * `GET /auth/mfa-factors/{id}/codes`: how many recovery
 * codes of the app are left.
 */
export async function getUserMfaRecoveryCodesHandler(
  context: RequestContext,
  input: GetUserMfaRecoveryCodesRequest,
): Promise<OperationResult> {
  const target = { userId: ownUserIdOf(context), factorId: input.path.id };
  const set = await readUserRecoveryCodes(context, target);
  return createResourceResult({
    status: 200,
    resource: toRecoveryCodeSetResource(context, { ...target, set }),
    fieldsets: parseFieldsets(input.query),
  });
}

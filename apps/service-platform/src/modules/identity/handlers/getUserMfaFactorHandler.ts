import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { readUserMfaFactor } from "../services/readUserMfaFactor.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetUserMfaFactorRequest } from "../interfaces/GetUserMfaFactorRequest.ts";

/**
 * `GET /auth/mfa-factors/{id}`: one of the caller's authenticator apps, with its `ETag`.
 */
export async function getUserMfaFactorHandler(
  context: RequestContext,
  input: GetUserMfaFactorRequest,
): Promise<OperationResult> {
  const found = await readUserMfaFactor(context, { userId: ownUserIdOf(context), factorId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toMfaFactorResource(context, found),
    fieldsets: parseFieldsets(input.query),
  });
}

import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { createUserMfaFactor } from "../services/createUserMfaFactor.ts";
import { ownUserIdOf } from "../services/ownUserIdOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateUserMfaFactorRequest } from "../interfaces/CreateUserMfaFactorRequest.ts";

/**
 * `POST /auth/mfa-factors`: adds a pending authenticator app;
 * its `otpauth://` URI is in `meta.secret`, once.
 */
export async function createUserMfaFactorHandler(
  context: RequestContext,
  input: CreateUserMfaFactorRequest,
): Promise<OperationResult> {
  const created = await createUserMfaFactor(context, {
    userId: ownUserIdOf(context),
    name: input.body.data.attributes.name,
  });
  return createResourceResult({
    status: 201,
    resource: toMfaFactorResource(context, created.factor),
    meta: { secret: created.otpauthUri },
  });
}

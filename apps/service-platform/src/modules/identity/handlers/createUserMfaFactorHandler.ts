import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toMfaFactorResource } from "../mappers/toMfaFactorResource.ts";
import { createUserMfaFactor } from "../services/createUserMfaFactor.ts";

/**
 * `POST /organization/users/{id}/mfa`: adds a pending authenticator app;
 * its `otpauth://` URI is in `meta.secret`, once.
 */
export const createUserMfaFactorHandler: OperationHandler<"createUserMfaFactor"> = async (context, input) => {
  const created = await createUserMfaFactor(context, {
    userId: input.path.id,
    name: input.body.data.attributes.name,
  });
  return createResourceResult({
    status: 201,
    resource: toMfaFactorResource(context, created.factor),
    meta: { secret: created.otpauthUri },
  });
};

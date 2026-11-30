import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toTokenResource } from "../mappers/toTokenResource.ts";
import { createToken } from "../services/createToken.ts";

/**
 * `POST /organization/users/{id}/tokens`: creates a personal access token
 * for the caller; the secret is in `meta.secret` this once.
 */
export const createUserTokenHandler: OperationHandler<"createUserToken"> = async (context, input) => {
  const { attributes } = input.body.data;
  const created = await createToken(context, {
    holder: { type: "user", id: input.path.id },
    name: attributes.name,
    expiresAt: attributes.expiresAt,
  });
  return createResourceResult({
    status: 201,
    resource: toTokenResource(context, created.token),
    meta: { secret: created.secret },
  });
};

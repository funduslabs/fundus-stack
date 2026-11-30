import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toAuthorizationResource } from "../mappers/toAuthorizationResource.ts";
import { decideAuthorization } from "../services/decideAuthorization.ts";

/**
 * `POST /auth/authorizations/{id}/decision`: approves or denies; the
 * browser goes on to `meta.redirectUri`.
 */
export const decideAuthorizationHandler: OperationHandler<"decideAuthorization"> = async (context, input) => {
  const decided = await decideAuthorization(context, {
    authorizationId: input.path.id,
    approved: input.body.data.attributes.approved,
  });
  return createResourceResult({
    status: 200,
    resource: toAuthorizationResource(context, decided),
    meta: { redirectUri: decided.redirectUri },
  });
};

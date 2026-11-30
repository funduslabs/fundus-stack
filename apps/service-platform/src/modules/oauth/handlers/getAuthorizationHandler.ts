import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toAuthorizationResource } from "../mappers/toAuthorizationResource.ts";
import { readAuthorization } from "../services/readAuthorization.ts";

/**
 * `GET /auth/authorizations/{id}`: the pending authorization the consent
 * screen asks the user about.
 */
export const getAuthorizationHandler: OperationHandler<"getAuthorization"> = async (context, input) =>
  createResourceResult({
    status: 200,
    resource: toAuthorizationResource(
      context,
      await readAuthorization(context, { authorizationId: input.path.id }),
    ),
    fieldsets: parseFieldsets(input.query),
  });

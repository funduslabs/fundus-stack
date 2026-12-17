import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toAuthorizationResource } from "../mappers/toAuthorizationResource.ts";
import { readAuthorization } from "../services/readAuthorization.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetAuthorizationRequest } from "../interfaces/GetAuthorizationRequest.ts";

/**
 * `GET /auth/authorizations/{id}`: the pending authorization the consent
 * screen asks the user about.
 */
export async function getAuthorizationHandler(
  context: RequestContext,
  input: GetAuthorizationRequest,
): Promise<OperationResult> {
  return createResourceResult({
    status: 200,
    resource: toAuthorizationResource(
      context,
      await readAuthorization(context, { authorizationId: input.path.id }),
    ),
    fieldsets: parseFieldsets(input.query),
  });
}

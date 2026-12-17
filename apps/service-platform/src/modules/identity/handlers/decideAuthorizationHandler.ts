import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toAuthorizationResource } from "../mappers/toAuthorizationResource.ts";
import { decideAuthorization } from "../services/decideAuthorization.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DecideAuthorizationRequest } from "../interfaces/DecideAuthorizationRequest.ts";

/**
 * `POST /auth/authorizations/{id}/decision`: approves or denies; the
 * browser goes on to `meta.redirectUri`.
 */
export async function decideAuthorizationHandler(
  context: RequestContext,
  input: DecideAuthorizationRequest,
): Promise<OperationResult> {
  const decided = await decideAuthorization(context, {
    authorizationId: input.path.id,
    approved: input.body.data.attributes.approved,
  });
  return createResourceResult({
    status: 200,
    resource: toAuthorizationResource(context, decided),
    meta: { redirectUri: decided.redirectUri },
  });
}

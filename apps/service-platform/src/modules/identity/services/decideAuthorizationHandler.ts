import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toAuthorizationResource } from "./toAuthorizationResource.ts";
import { decideAuthorization } from "./decideAuthorization.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DecideAuthorizationRequest } from "../interfaces/DecideAuthorizationRequest.ts";

/**
 * `POST /auth/authorizations/{id}/decide`: approves or denies; the
 * browser goes on to `meta.redirectUri`.
 *
 * @param context - The request.
 * @param input - The validated path and body.
 * @returns The answer, or why it failed.
 */
export async function decideAuthorizationHandler(
  context: RequestContext,
  input: DecideAuthorizationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const decided = await decideAuthorization(context, {
    authorizationId: input.path.id,
    approved: input.body.data.attributes.approved,
  });
  if (!decided.isOk) return decided;
  return ok(
    createResourceResult({
      status: 200,
      resource: toAuthorizationResource(decided.value),
      meta: { redirectUri: decided.value.redirectUri },
    }),
  );
}

import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAuthorizationResource } from "./toAuthorizationResource.ts";
import { decideAuthorization } from "./decideAuthorization.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDecideAuthorizationRequest } from "../interfaces/IDecideAuthorizationRequest.ts";

/**
 * `POST /auth/authorizations/{id}/decide`: approves or denies; the
 * browser goes on to `meta.redirectUri`.
 *
 * @param context - The request.
 * @param input - The validated path and body.
 * @returns The answer, or why it failed.
 */
export async function decideAuthorizationHandler(
  context: IRequestContext,
  input: IDecideAuthorizationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const decided = await decideAuthorization(context, {
    authorizationId: input.path.id,
    isApproved: input.body.data.attributes.isApproved,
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

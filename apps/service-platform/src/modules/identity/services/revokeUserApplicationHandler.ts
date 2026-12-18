import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { revokeUserApplication } from "./revokeUserApplication.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RevokeUserApplicationRequest } from "../interfaces/RevokeUserApplicationRequest.ts";

/**
 * `DELETE /organization/users/{id}/applications/{applicationId}`: revokes
 * the user's authorisation of the application and its tokens.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the authorisation was not revoked.
 */
export async function revokeUserApplicationHandler(
  context: RequestContext,
  input: RevokeUserApplicationRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const revoked = await revokeUserApplication(context, {
    userId: input.path.id,
    applicationId: input.path.applicationId,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}

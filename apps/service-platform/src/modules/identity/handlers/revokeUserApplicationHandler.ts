import type { OperationResult } from "@fundusstack/server";
import { revokeUserApplication } from "../services/revokeUserApplication.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeUserApplicationRequest } from "../interfaces/RevokeUserApplicationRequest.ts";

/**
 * `DELETE /organization/users/{id}/applications/{applicationId}`: revokes
 * the user's authorisation of the application and its tokens.
 */
export async function revokeUserApplicationHandler(
  context: RequestContext,
  input: RevokeUserApplicationRequest,
): Promise<OperationResult> {
  await revokeUserApplication(context, {
    userId: input.path.id,
    applicationId: input.path.applicationId,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}

import type { OperationResult } from "@fundusstack/server";
import { revokeUserSessions } from "../services/revokeUserSessions.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeUserSessionsRequest } from "../interfaces/RevokeUserSessionsRequest.ts";

/**
 * `DELETE /organization/users/{id}/sessions`: signs the user out
 * everywhere except in the caller's own session.
 */
export async function revokeUserSessionsHandler(
  context: RequestContext,
  input: RevokeUserSessionsRequest,
): Promise<OperationResult> {
  await revokeUserSessions(context, { userId: input.path.id });
  return { status: 204 };
}

import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toUserSessionResource } from "../mappers/toUserSessionResource.ts";
import { readUserSession } from "../services/readUserSession.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetUserSessionRequest } from "../interfaces/GetUserSessionRequest.ts";

/**
 * `GET /organization/users/{id}/sessions/{sessionId}`: one session of a user that has not ended, with its `ETag`.
 */
export async function getUserSessionHandler(
  context: RequestContext,
  input: GetUserSessionRequest,
): Promise<OperationResult> {
  const found = await readUserSession(context, { userId: input.path.id, sessionId: input.path.sessionId });
  return createResourceResult({
    status: 200,
    resource: toUserSessionResource(context, found),
    fieldsets: parseFieldsets(input.query),
  });
}

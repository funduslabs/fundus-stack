import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { revokeUserSessions } from "./revokeUserSessions.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RevokeUserSessionsRequest } from "../interfaces/RevokeUserSessionsRequest.ts";

/**
 * `DELETE /organization/users/{id}/sessions`: signs the user out
 * everywhere except in the caller's own session.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the sessions were not revoked.
 */
export async function revokeUserSessionsHandler(
  context: RequestContext,
  input: RevokeUserSessionsRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const revoked = await revokeUserSessions(context, { userId: input.path.id });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}
